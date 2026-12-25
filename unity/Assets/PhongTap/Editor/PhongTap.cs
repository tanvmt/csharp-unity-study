using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.TestTools.TestRunner.Api;
using UnityEngine;

namespace PhongTap
{
    [Serializable]
    public class Exercise
    {
        public string id, file, name;
        public string[] see;

        public string Category => char.ToUpperInvariant(id[0]) + id.Substring(1);
        public string Script => Lab.Work + "/Bai/" + file + ".cs";
    }

    /// <summary>Chép đề bài ra Assets/BaiTap, chạy bài chấm và giữ kết quả.</summary>
    [InitializeOnLoad]
    public static class Lab
    {
        public const string Work = "Assets/BaiTap";
        const string Source = "De", PlayKey = "PhongTap.Play", ReportKey = "PhongTap.Report", RunKey = "PhongTap.Run", OpenedKey = "PhongTap.Opened";

        [Serializable]
        class ExerciseFile { public List<Exercise> list; }

        public static readonly List<Exercise> All = JsonUtility.FromJson<ExerciseFile>(File.ReadAllText(Source + "/bai.json")).list;
        static readonly TestRunnerApi Api = ScriptableObject.CreateInstance<TestRunnerApi>();

        static Lab()
        {
            Api.RegisterCallbacks(new Grader());
            EditorApplication.playModeStateChanged += OnPlayMode;
            if (Application.isBatchMode)
                return;
            EditorApplication.delayCall += () =>
            {
                Setup();
                if (SessionState.GetBool(OpenedKey, false))
                    return;
                SessionState.SetBool(OpenedKey, true);
                LabWindow.Open();
            };
        }

        /// <summary>Bài của người học chỉ được chép khi chưa có. Demo và bài chấm thì luôn theo bản trong De.</summary>
        public static void Setup()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
                return;
            bool changed = false;
            foreach (var folder in new[] { "Bai", "Demo", "Test" })
            {
                Directory.CreateDirectory(Work + "/" + folder);
                foreach (var from in Directory.GetFiles(Source + "/" + folder))
                {
                    var to = Work + "/" + folder + "/" + Path.GetFileName(from);
                    bool keep = folder == "Bai" && to.EndsWith(".cs");
                    if (File.Exists(to) && (keep || File.ReadAllText(to) == File.ReadAllText(from)))
                        continue;
                    File.Copy(from, to, true);
                    changed = true;
                }
            }
            if (changed)
                AssetDatabase.Refresh();
        }

        public static void Restore(Exercise exercise)
        {
            File.Copy(Source + "/Bai/" + exercise.file + ".cs", exercise.Script, true);
            SessionState.EraseString(ResultKey(exercise.id));
            AssetDatabase.Refresh();
        }

        // ---- Chơi thử ----
        public static void Play(Exercise exercise)
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())
                return;
            EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects);
            SessionState.SetString(PlayKey, exercise.Category);
            EditorApplication.EnterPlaymode();
        }

        static void OnPlayMode(PlayModeStateChange state)
        {
            if (state != PlayModeStateChange.EnteredPlayMode)
                return;
            var name = SessionState.GetString(PlayKey, "");
            SessionState.EraseString(PlayKey);
            if (name == "")
                return;
            var type = Type.GetType("PhongTap.Demo.Demo" + name + ", PhongTap.Demo");
            if (type == null)
                Debug.LogError("Không tìm thấy phần chơi thử của " + name);
            else
                new GameObject("Chơi thử " + name).AddComponent(type);
        }

        // ---- Chấm bài ----
        public static bool Running => SessionState.GetBool(RunKey, false);

        public static void Grade(IEnumerable<Exercise> exercises)
        {
            var list = exercises.ToList();
            foreach (var exercise in list)
                SessionState.EraseString(ResultKey(exercise.id));
            SessionState.SetBool(RunKey, true);
            Api.Execute(new ExecutionSettings(new Filter
            {
                testMode = TestMode.PlayMode,
                categoryNames = list.Select(e => e.Category).ToArray()
            }));
        }

        static string ResultKey(string id) => "PhongTap.Result." + id;

        [Serializable]
        public class Line { public bool ok; public string text, error; }

        [Serializable]
        public class Result { public List<Line> lines = new List<Line>(); }

        public static Result ResultOf(Exercise exercise)
        {
            var json = SessionState.GetString(ResultKey(exercise.id), "");
            return json == "" ? null : JsonUtility.FromJson<Result>(json);
        }

        /// <summary>Phải cho ra cùng kết quả với labCode trong data/lab.js.</summary>
        public static string Code(string id)
        {
            uint h = 0x811c9dc5;
            foreach (char c in id + "|phong-tap")
                h = unchecked((h ^ c) * 0x01000193);
            var text = "";
            for (; h > 0; h /= 36)
                text = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[(int)(h % 36)] + text;
            return text.PadLeft(7, '0');
        }

        class Grader : ICallbacks
        {
            public void RunStarted(ITestAdaptor testsToRun) { }
            public void TestStarted(ITestAdaptor test) { }
            public void TestFinished(ITestResultAdaptor result) { }

            public void RunFinished(ITestResultAdaptor result)
            {
                SessionState.SetBool(RunKey, false);
                var results = new Dictionary<string, Result>();
                Collect(result, results);
                foreach (var pair in results)
                    SessionState.SetString(ResultKey(pair.Key), JsonUtility.ToJson(pair.Value));
                foreach (var window in Resources.FindObjectsOfTypeAll<LabWindow>())
                    window.Repaint();
                var report = SessionState.GetString(ReportKey, "");
                if (report == "")
                    return;
                File.WriteAllText(report, Report());
                EditorApplication.delayCall += () => EditorApplication.Exit(0);
            }

            static void Collect(ITestResultAdaptor node, Dictionary<string, Result> results)
            {
                if (node.HasChildren)
                {
                    foreach (var child in node.Children)
                        Collect(child, results);
                    return;
                }
                // Tên lớp chấm bài có dạng Cham.Bai01
                var exercise = All.Find(e => node.Test.FullName.StartsWith("Cham." + e.Category + "."));
                if (exercise == null)
                    return;
                if (!results.TryGetValue(exercise.id, out var result))
                    results[exercise.id] = result = new Result();
                bool ok = node.TestStatus == TestStatus.Passed;
                result.lines.Add(new Line { ok = ok, text = node.Test.Description, error = ok ? "" : Explain(node.Message ?? "", node.StackTrace ?? "") });
            }

            /// <summary>Bỏ phần chỉ có ích cho người viết bài chấm, và chỉ ra dòng code gây lỗi nếu có.</summary>
            static string Explain(string message, string stack)
            {
                message = Regex.Replace(message.Replace("\r", ""), @" \+/- [\d.]+d", "");
                message = Regex.Replace(message, @"(\d+\.\d{1,3})\d*d\b", "$1");
                var lines = message.Split('\n').Select(l => l.TrimEnd())
                    .Where(l => l.Trim() != "" && !l.StartsWith("  at ") && !l.Contains("GC memory") && !l.Contains("TestDelegate"));
                var text = string.Join("\n", lines).Trim()
                    .Replace("Unhandled log message: ", "Console báo lỗi: ")
                    .Replace(" Use UnityEngine.TestTools.LogAssert.Expect", "")
                    .Replace("Expected:", "Cần:").Replace("But was:", "Đang là:");
                var at = Regex.Match(message + "\n" + stack, @"(Bai\d\d_\w+\.cs):(\d+)");
                return at.Success ? $"{text}\nXảy ra ở {at.Groups[1].Value}, dòng {at.Groups[2].Value}" : text;
            }
        }

        // ---- Chấm bằng dòng lệnh, dùng khi sửa đề (xem README) ----
        static string Report() => string.Join("\n", All.Select(e =>
        {
            var lines = ResultOf(e)?.lines ?? new List<Line>();
            return $"{e.id} {Code(e.id)} {lines.Count(l => l.ok)}/{lines.Count}\n" + string.Join("\n",
                lines.Select(l => (l.ok ? "  + " : "  - ") + l.text + (l.ok ? "" : " | " + l.error.Replace("\r", "").Replace("\n", " / "))));
        })) + "\n";

        public static void BatchSetup() => Setup();

        public static void BatchGrade()
        {
            SessionState.SetString(ReportKey, Path.GetFullPath("Logs/ket-qua.txt"));
            Grade(All);
        }
    }

    public class LabWindow : EditorWindow
    {
        Vector2 _scroll;
        string _open = "";
        GUIStyle _wrap, _title;

        [MenuItem("Phòng tập/Mở bảng bài tập")]
        public static void Open() => GetWindow<LabWindow>("Phòng tập").minSize = new Vector2(380, 400);

        void OnGUI()
        {
            _wrap ??= new GUIStyle(EditorStyles.label) { wordWrap = true };
            _title ??= new GUIStyle(EditorStyles.boldLabel) { fontSize = 14, wordWrap = true };

            bool broken = EditorUtility.scriptCompilationFailed;
            bool busy = EditorApplication.isPlayingOrWillChangePlaymode || EditorApplication.isCompiling;
            if (broken)
                EditorGUILayout.HelpBox("Code đang có lỗi biên dịch. Mở cửa sổ Console, sửa hết dòng đỏ rồi mới chơi thử hoặc chấm bài được.", MessageType.Error);
            else if (busy)
                EditorGUILayout.HelpBox(Lab.Running ? "Đang chấm bài..." : "Đang chạy. Bấm Play lần nữa để dừng.", MessageType.Info);
            else
                EditorGUILayout.HelpBox("Chơi thử để thấy lỗi, mở code để sửa, rồi chấm bài. Giữ nguyên tên các hàm public để bài chấm tìm được chúng.", MessageType.None);

            _scroll = EditorGUILayout.BeginScrollView(_scroll);
            for (int i = 0; i < Lab.All.Count; i++)
                Draw(Lab.All[i], i + 1, broken || busy);
            EditorGUILayout.EndScrollView();

            using (new EditorGUI.DisabledScope(broken || busy))
                if (GUILayout.Button("Chấm tất cả", GUILayout.Height(28)))
                    Lab.Grade(Lab.All);
        }

        void Draw(Exercise exercise, int number, bool locked)
        {
            var result = Lab.ResultOf(exercise);
            bool done = result != null && result.lines.All(l => l.ok);
            var state = result == null ? "" : done ? "  ✔ ĐẠT" : $"  {result.lines.Count(l => l.ok)}/{result.lines.Count}";

            bool open = _open == exercise.id;
            if (EditorGUILayout.BeginFoldoutHeaderGroup(open, $"Bài {number}. {exercise.name}{state}") != open)
                _open = open ? "" : exercise.id;
            EditorGUILayout.EndFoldoutHeaderGroup();
            if (!open)
                return;

            using (new EditorGUILayout.VerticalScope(EditorStyles.helpBox))
            {
                GUILayout.Label("Người chơi báo", _title);
                foreach (var line in exercise.see)
                    GUILayout.Label("• " + line, _wrap);
                GUILayout.Space(6);

                using (new EditorGUILayout.HorizontalScope())
                {
                    using (new EditorGUI.DisabledScope(locked))
                        if (GUILayout.Button("Chơi thử", GUILayout.Height(26)))
                            Lab.Play(exercise);
                    if (GUILayout.Button("Mở code", GUILayout.Height(26)))
                        AssetDatabase.OpenAsset(AssetDatabase.LoadAssetAtPath<MonoScript>(exercise.Script));
                    using (new EditorGUI.DisabledScope(locked))
                        if (GUILayout.Button("Chấm bài", GUILayout.Height(26)))
                            Lab.Grade(new[] { exercise });
                }

                if (result != null)
                    foreach (var line in result.lines)
                    {
                        EditorGUILayout.HelpBox((line.ok ? "Đạt: " : "Chưa đạt: ") + line.text + (line.ok ? "" : "\n" + line.error), line.ok ? MessageType.Info : MessageType.Error);
                    }
                if (done)
                {
                    GUILayout.Label("Mã hoàn thành, nhập vào mục Unity trên web để nhận XP:", _wrap);
                    EditorGUILayout.SelectableLabel(Lab.Code(exercise.id), _title, GUILayout.Height(22));
                }

                using (new EditorGUI.DisabledScope(EditorApplication.isPlayingOrWillChangePlaymode))
                    if (GUILayout.Button("Làm lại từ đầu", EditorStyles.miniButton)
                        && EditorUtility.DisplayDialog("Làm lại từ đầu", $"Code bạn đã viết trong {exercise.file}.cs sẽ bị thay bằng đề gốc.", "Thay", "Giữ lại"))
                        Lab.Restore(exercise);
            }
        }
    }
}
