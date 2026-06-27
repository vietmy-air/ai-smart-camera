import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const HistoryPage = ({ token }) => {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');

  // Lấy dữ liệu từ Backend
  const fetchHistory = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/history?search=${search}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error("Lỗi fetch lịch sử", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [search]); // Tự động search khi gõ phím

  // HÀM XUẤT CSV
  const exportCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(history);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "History");
    XLSX.writeFile(workbook, "History_Export.csv");
  };

  // HÀM XUẤT PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Bao Cao Lich Su AI Camera", 14, 15);
    
    const tableColumn = ["ID", "Vat The", "Do Chinh Xac", "Trang Thai", "Thoi Gian Lay"];
    const tableRows = [];

    history.forEach(item => {
      const rowData = [
        item.trackingId,
        item.objectName,
        `${Math.round(item.confidence * 100)}%`,
        item.status,
        new Date(item.timePickedUp || item.createdAt).toLocaleString('vi-VN')
      ];
      tableRows.push(rowData);
    });

    doc.autoTable({ head: [tableColumn], body: tableRows, startY: 20 });
    doc.save("History_Export.pdf");
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg transition-colors">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Lịch sử sự kiện</h2>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700">Xuất Excel</button>
          <button onClick={exportPDF} className="bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700">Xuất PDF</button>
        </div>
      </div>

      <div className="mb-4">
        <input 
          type="text" 
          placeholder="Tìm kiếm vật thể (VD: Laptop, Bottle)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded bg-transparent dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              <th className="p-3 border-b dark:border-slate-600">Tracking ID</th>
              <th className="p-3 border-b dark:border-slate-600">Vật thể</th>
              <th className="p-3 border-b dark:border-slate-600">Độ tin cậy</th>
              <th className="p-3 border-b dark:border-slate-600">Trạng thái</th>
              <th className="p-3 border-b dark:border-slate-600">Thời gian</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item, idx) => (
              <tr key={idx} className="border-b dark:border-slate-700 text-slate-800 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="p-3 font-mono text-sm">{item.trackingId}</td>
                <td className="p-3 font-semibold">{item.objectName}</td>
                <td className="p-3">{Math.round(item.confidence * 100)}%</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs ${item.status === 'picked_up' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                    {item.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-3">{new Date(item.timePickedUp || item.createdAt).toLocaleString('vi-VN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryPage;