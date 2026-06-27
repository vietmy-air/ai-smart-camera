import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Camera from './components/Camera';
import HistoryPage from './pages/HistoryPage';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' or 'history'

  // Logic Login
  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }) // Mặc định cho demo
    });
    const data = await res.json();
    if (data.token) {
      setToken(data.token);
      localStorage.setItem('token', data.token);
    } else {
      alert("Đăng nhập thất bại. Hãy gọi API setup trước.");
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
  };

  // Áp dụng class 'dark' vào thẻ HTML cao nhất
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Nếu chưa đăng nhập, hiển thị form Login
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 transition-colors">
        <form onSubmit={handleLogin} className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-2xl flex flex-col items-center">
          <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-white">AI System Login</h2>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded shadow hover:bg-blue-700">
            Đăng nhập với quyền Admin
          </button>
        </form>
      </div>
    );
  }

  // Giao diện chính sau khi đăng nhập
  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      <Toaster position="top-right" />

      {/* NAVBAR */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-8 bg-white dark:bg-slate-800 p-4 rounded-xl shadow">
        <div className="flex gap-4 items-center">
          <h1 className="text-2xl font-bold text-emerald-500">AI Smart Camera</h1>
          <nav className="flex gap-2 ml-4 border-l border-slate-300 dark:border-slate-600 pl-4">
            <button
              onClick={() => setActiveTab('camera')}
              className={`px-4 py-1 rounded ${activeTab === 'camera' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
              Monitor
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-1 rounded ${activeTab === 'history' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
              History & Audit
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full bg-slate-200 dark:bg-slate-700 text-xl shadow"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <button onClick={handleLogout} className="text-sm font-medium text-red-500 hover:text-red-700">
            Logout
          </button>
        </div>
      </header>

      {/* KHU VỰC HIỂN THỊ NỘI DUNG (TAB) */}
      <main className="w-full max-w-6xl">
        {activeTab === 'camera' ? <Camera /> : <HistoryPage token={token} />}
      </main>
    </div>
  );
}

export default App;