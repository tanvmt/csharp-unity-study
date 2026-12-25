using System;
using System.Collections.Generic;

namespace Bai07
{
    /// <summary>Lưới màu. Bấm một ô thì cả vùng cùng màu liền nhau được tô màu mới.</summary>
    public class ColorGrid
    {
        public readonly int Width, Height;
        readonly int[] _cells; // xếp lần lượt từng hàng

        /// <summary>Ví dụ: new ColorGrid("112", "122") là lưới rộng 3, cao 2.</summary>
        public ColorGrid(params string[] rows)
        {
            Height = rows.Length;
            Width = rows[0].Length;
            _cells = new int[Width * Height];
            for (int i = 0; i < _cells.Length; i++)
                _cells[i] = rows[i / Width][i % Width] - '0';
        }

        public int Get(int x, int y) => _cells[y * Width + x];
        void Set(int x, int y, int color) => _cells[y * Width + x] = color;

        /// <summary>Tô màu và trả về số ô đã đổi màu.</summary>
        public int Fill(int x, int y, int color)
        {
            int old = Get(x, y);
            if (old == color)
                return 0;
            int changed = 0, steps = 0;
            var queue = new Queue<(int x, int y)>();
            Set(x, y, color);
            queue.Enqueue((x, y));
            while (queue.Count > 0)
            {
                // Chốt an toàn để Unity không bị treo. Đừng xoá, hãy tìm lý do nó bị chạm tới.
                if (++steps > 10000)
                    throw new InvalidOperationException("Vòng lặp chạy quá 10000 bước");
                var cell = queue.Dequeue();
                changed++;
                TryAdd(queue, cell.x + 1, cell.y, old, color);
                TryAdd(queue, cell.x - 1, cell.y, old, color);
                TryAdd(queue, cell.x, cell.y + 1, old, color);
                TryAdd(queue, cell.x, cell.y - 1, old, color);
            }
            return changed;
        }

        void TryAdd(Queue<(int x, int y)> queue, int x, int y, int old, int color)
        {
            if (x < 0 || y < 0 || x >= Width || y >= Height)
                return;
            if (Get(x, y) != old)
                return;
            Set(x, y, color); // đánh dấu ngay lúc cho vào hàng đợi
            queue.Enqueue((x, y));
        }
    }
}
