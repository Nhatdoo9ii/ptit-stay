import React, { useEffect, useState } from 'react';
import { Home, Users, Receipt, Search, Plus, GraduationCap, LogIn, LogOut, Sun, Moon } from 'lucide-react';
import RoomCard from './components/RoomCard';
import RoomModal from './components/RoomModal';
import AddRoomModal from './components/AddRoomModal';
import ExpenseLedger from './components/ExpenseLedger';
import AuthModal from './components/AuthModal';

const AREAS = ['all', 'Ao Sen', 'Mộ Lao', 'Văn Quán', 'Chiến Thắng', 'Nguyễn Trãi'];

export default function App() {
  const [activeTab, setActiveTab] = useState('phong_tro'); // 'phong_tro' | 'o_ghep' | 'so_thu_chi'
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [area, setArea] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('ptit_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ptit_theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('ptit_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('ptit_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ptit_user');
  };

  const fetchRooms = async () => {
    if (activeTab === 'so_thu_chi') return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: activeTab,
        area,
        search,
      });
      const res = await fetch(`/api/rooms?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [activeTab, area]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRooms();
  };

  const handleReviewAdded = (updatedRoom) => {
    setSelectedRoom(updatedRoom);
    setRooms((prev) => prev.map((r) => (r._id === updatedRoom._id ? updatedRoom : r)));
  };

  const handleRoomCreated = (newRoom) => {
    if (newRoom.type === activeTab) {
      setRooms((prev) => [newRoom, ...prev]);
    } else {
      setActiveTab(newRoom.type);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('phong_tro');
              setArea('all');
              setSearch('');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                PTIT <span className="text-red-600 dark:text-red-500">Stay</span>
              </h1>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Tìm trọ uy tín & Sổ thu chi sinh viên Hà Đông
              </p>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              onClick={() => setActiveTab('phong_tro')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                activeTab === 'phong_tro'
                  ? 'bg-white text-red-600 shadow-2xs dark:bg-slate-900 dark:text-red-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              Tìm trọ
            </button>
            <button
              onClick={() => setActiveTab('o_ghep')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                activeTab === 'o_ghep'
                  ? 'bg-white text-red-600 shadow-2xs dark:bg-slate-900 dark:text-red-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              Ở ghép
            </button>
            <button
              onClick={() => setActiveTab('so_thu_chi')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                activeTab === 'so_thu_chi'
                  ? 'bg-white text-red-600 shadow-2xs dark:bg-slate-900 dark:text-red-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Receipt className="w-4 h-4" />
              Sổ thu chi
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              title={darkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-slate-700"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => (currentUser ? setIsAddOpen(true) : setIsAuthOpen(true))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-700"
            >
              <Plus className="w-4 h-4" />
              Đăng tin
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800 px-3 py-1.5">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] font-medium text-red-600 dark:text-red-400">{currentUser.studentId}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800 px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <LogIn className="w-4 h-4" />
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {activeTab === 'so_thu_chi' ? (
          currentUser ? (
            <ExpenseLedger />
          ) : (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-xs my-8">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                <Receipt className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                Vui lòng đăng nhập để xem Sổ thu chi
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Chỉ thành viên sinh viên PTIT đã đăng nhập mới có thể xem và quản lý hóa đơn phòng trọ.
              </p>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <LogIn className="w-4 h-4" />
                Đăng nhập ngay
              </button>
            </div>
          )
        ) : (
          <div className="space-y-6">
            {/* Search & Filter Bar */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm theo tên đường, ngõ Ao Sen, Mộ Lao, giá..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-400 pl-9 pr-3 py-2 text-sm focus:border-red-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 dark:bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-red-700"
                >
                  Tìm
                </button>
              </form>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {AREAS.map((a) => (
                  <button
                    key={a}
                    onClick={() => setArea(a)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      area === a
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {a === 'all' ? 'Tất cả Hà Đông' : a}
                  </button>
                ))}
              </div>
            </div>

            {/* Room Grid */}
            {loading ? (
              <p className="text-center text-sm text-slate-500 py-12">Đang tải danh sách...</p>
            ) : rooms.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                Không tìm thấy phòng phù hợp. Hãy thử đổi khu vực hoặc đăng tin mới!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {rooms.map((room) => (
                  <RoomCard key={room._id} room={room} onSelect={setSelectedRoom} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        PTIT Stay Prototype • Giải pháp hỗ trợ tân sinh viên PTIT Hà Đông tìm trọ & quản lý chi phí minh bạch
      </footer>

      <RoomModal
        room={selectedRoom}
        currentUser={currentUser}
        onRequireAuth={() => {
          setSelectedRoom(null);
          setIsAuthOpen(true);
        }}
        onClose={() => setSelectedRoom(null)}
        onReviewAdded={handleReviewAdded}
      />
      <AddRoomModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={handleRoomCreated}
      />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
