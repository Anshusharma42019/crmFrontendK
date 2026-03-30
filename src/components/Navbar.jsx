import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ onMenuClick, darkMode, toggleDark }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex items-center justify-between px-4 shadow-sm">
      <button onClick={onMenuClick} className="lg:hidden text-gray-600 dark:text-gray-300 text-2xl">☰</button>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        <button onClick={toggleDark} className="text-xl" title="Toggle dark mode">
          {darkMode ? '☀️' : '🌙'}
        </button>
        <div className="relative">
          <button onClick={() => setOpen(!open)}
            className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200 hover:text-indigo-600">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span className="hidden sm:block">{user?.name}</span>
            <span>▾</span>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-gray-700 rounded-lg shadow-lg border dark:border-gray-600 z-50">
              <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-b dark:border-gray-600 capitalize">{user?.role}</div>
              <button onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-600">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
