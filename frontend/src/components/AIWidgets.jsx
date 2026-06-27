import { useState } from 'react';
import { CheckSquare, Package, AlertCircle } from 'lucide-react';

// =======================
// Object Counter
// =======================
export const ObjectCounter = ({ counter }) => {
  const items = Object.entries(counter).filter(([_, count]) => count > 0);

  return (
    <div className="bg-slate-700 p-4 rounded-lg mb-4 border border-slate-600">
      <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center gap-2">
        <Package size={20} />
        Object Counter
      </h3>

      {items.length === 0 ? (
        <p className="text-slate-400 text-sm">
          Chưa phát hiện vật thể...
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map(([name, count]) => (
            <div
              key={name}
              className="bg-slate-800 px-3 py-2 rounded-md flex items-center justify-between gap-4 border border-slate-600"
            >
              <span className="text-slate-200 font-medium">
                {name}
              </span>

              <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                {count}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// =======================
// Checklist
// =======================
export const Checklist = ({ counter }) => {
  const [targetItems, setTargetItems] = useState([
    'Laptop',
    'Bottle',
    'Keys',
  ]);

  const [newItem, setNewItem] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();

    if (!newItem.trim()) return;

    if (!targetItems.includes(newItem.trim())) {
      setTargetItems([...targetItems, newItem.trim()]);
    }

    setNewItem('');
  };

  return (
    <div className="bg-slate-700 p-4 rounded-lg border border-slate-600">
      <h3 className="text-lg font-semibold text-emerald-400 mb-3 flex items-center gap-2">
        <CheckSquare size={20} />
        Security Checklist
      </h3>

      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Thêm vật cần theo dõi..."
          className="flex-1 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-emerald-500"
        />

        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 px-3 py-2 rounded text-sm font-medium text-white"
        >
          Thêm
        </button>
      </form>

      <ul className="space-y-2">
        {targetItems.map((item) => {
          // Chuẩn hóa toàn bộ key trong counter về chữ thường
          const normalizedCounter = {};

          Object.keys(counter).forEach((key) => {
            normalizedCounter[key.toLowerCase()] = counter[key];
          });

          // So sánh không phân biệt chữ hoa/thường
          const searchItem = item.toLowerCase();
          const isPresent = normalizedCounter[searchItem] > 0;

          return (
            <li
              key={item}
              className={`flex items-center gap-3 p-2 rounded-md ${
                isPresent
                  ? 'bg-emerald-500/10 border border-emerald-500/30'
                  : 'bg-red-500/10 border border-red-500/30'
              }`}
            >
              {isPresent ? (
                <CheckSquare
                  size={18}
                  className="text-emerald-500"
                />
              ) : (
                <AlertCircle
                  size={18}
                  className="text-red-400"
                />
              )}

              <span
                className={`${
                  isPresent
                    ? 'text-emerald-100 line-through opacity-70'
                    : 'text-red-200 font-medium'
                }`}
              >
                {item}{' '}
                {isPresent
                  ? '(Đã lấy/Đang có)'
                  : '(Đang thiếu)'}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};