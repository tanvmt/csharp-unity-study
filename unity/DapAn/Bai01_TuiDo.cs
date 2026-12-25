using System;
using System.Collections.Generic;

namespace Bai01
{
    public struct Slot
    {
        public string Id;
        public int Count;
    }

    /// <summary>Túi đồ của người chơi.</summary>
    public class Inventory
    {
        readonly List<Slot> _slots = new List<Slot>();

        public int CountOf(string id)
        {
            foreach (var slot in _slots)
                if (slot.Id == id)
                    return slot.Count;
            return 0;
        }

        public void Add(string id, int amount)
        {
            int i = _slots.FindIndex(s => s.Id == id);
            if (i < 0)
            {
                _slots.Add(new Slot { Id = id, Count = amount });
                return;
            }
            var slot = _slots[i];
            slot.Count += amount;
            _slots[i] = slot;
        }

        /// <summary>Chụp lại túi đồ để hoàn tác về sau.</summary>
        public List<Slot> Snapshot()
        {
            return new List<Slot>(_slots);
        }

        public void Restore(List<Slot> snapshot)
        {
            _slots.Clear();
            _slots.AddRange(snapshot);
        }
    }

    /// <summary>Kệ hàng: mỗi món một nút, bấm nút nào thì thêm món đó vào túi.</summary>
    public class Shelf
    {
        public readonly List<Action> Buttons = new List<Action>();

        public Shelf(Inventory inventory, List<string> items)
        {
            foreach (var item in items)
                Buttons.Add(() => inventory.Add(item, 1));
        }
    }
}
