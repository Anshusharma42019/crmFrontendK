import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';
import { LayoutDashboard, Users, ClipboardList, Bell, Truck, UserCog, BarChart2, Settings } from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'staff'] },
  { to: '/customers', label: 'Customers', icon: Users, roles: ['admin', 'staff'] },
  { to: '/bookings', label: 'Bookings', icon: ClipboardList, roles: ['admin', 'staff'] },
  { to: '/followups', label: 'Follow-ups', icon: Bell, roles: ['admin', 'staff'] },
  { to: '/deliveries', label: 'Delivery Tracking', icon: Truck, roles: ['admin', 'staff'] },
  { to: '/staff', label: 'Staff', icon: UserCog, roles: ['admin'] },
  { to: '/reports', label: 'Reports', icon: BarChart2, roles: ['admin'] },
  { to: '/settings', label: 'Settings', icon: Settings, roles: ['admin', 'staff'] },
];

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  const filtered = links.filter(l => l.roles.includes(user?.role));

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-30 transform transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>
        <div className="p-5 border-b border-gray-700 flex flex-col items-center text-center">
          <img src={logo} alt="CRM Kanpur" className="h-16 w-16 object-contain rounded-xl bg-white p-1 mb-3 shadow-lg" />
          <h1 className="text-xl font-bold text-indigo-400">CRM Kanpur</h1>
          <p className="text-xs text-gray-400 mt-1 capitalize">{user?.role} Panel</p>
        </div>
        <nav className="p-3 space-y-1">
          {filtered.map(link => (
            <NavLink key={link.to} to={link.to} onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                ${isActive ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
              <link.icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
