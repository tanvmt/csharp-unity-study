using UnityEngine;

namespace Bai06
{
    /// <summary>Đạn bay thẳng theo hướng forward, dừng khi trúng collider đầu tiên.</summary>
    public class Bullet : MonoBehaviour
    {
        public float Speed = 100f;
        public Collider Hit;

        /// <summary>Được gọi ở mỗi FixedUpdate.</summary>
        public void Step(float dt)
        {
            if (Hit != null)
                return;
            transform.position += transform.forward * Speed * dt;
            var touched = Physics.OverlapSphere(transform.position, 0.05f);
            if (touched.Length > 0)
                Hit = touched[0];
        }
    }

    public static class Steering
    {
        /// <summary>Mục tiêu có ở phía trước mặt không?</summary>
        public static bool IsInFront(Transform me, Vector3 target)
        {
            return Vector3.Dot(me.forward, target) > 0f;
        }

        /// <summary>input là cần điều khiển: x và y từ -1 tới 1, gạt nhẹ thì đi chậm.</summary>
        public static Vector3 Move(Vector3 position, Vector2 input, float speed, float dt)
        {
            return position + new Vector3(input.x, 0f, input.y) * speed * dt;
        }
    }
}
