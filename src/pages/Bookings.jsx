import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { formatDate, STATUS_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['New', 'Verified', 'Cancelled', 'Deleted'];
const EMPTY = { customer: '', price: '', assignedStaff: '', status: 'New', bookingDate: '' };

const Bookings = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ bookings: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', staff: '', from: '', to: '' });
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [customers, setCustomers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/bookings', { params: { page, limit: 10, ...filters } });
      setData(res);
    } finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);
  useEffect(() => {
    api.get('/customers', { params: { limit: 100 } }).then(r => setCustomers(r.data.customers));
    api.get('/users').then(r => setStaffList(r.data));
  }, []);

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (b) => {
    setSelected(b);
    setForm({ customer: b.customer?._id || '', price: b.price || '', assignedStaff: b.assignedStaff?._id || '', status: b.status, bookingDate: b.bookingDate?.split('T')[0] || '' });
    setModal('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') { await api.post('/bookings', form); toast.success('Booking created'); }
      else { await api.put(`/bookings/${selected._id}`, form); toast.success('Booking updated'); }
      setModal(null); fetchBookings();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this booking?')) return;
    try { await api.delete(`/bookings/${id}`); toast.success('Deleted'); fetchBookings(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Bookings</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ New Booking</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow flex flex-wrap gap-3">
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        {user.role === 'admin' && (
          <select value={filters.staff} onChange={e => setFilters({ ...filters, staff: e.target.value })}
            className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
            <option value="">All Staff</option>
            {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        )}
        <input type="date" value={filters.from} onChange={e => setFilters({ ...filters, from: e.target.value })}
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
        <input type="date" value={filters.to} onChange={e => setFilters({ ...filters, to: e.target.value })}
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
        <button onClick={() => setFilters({ status: '', staff: '', from: '', to: '' })} className="text-sm text-gray-500 hover:text-red-500">Clear</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Customer','Phone','Price','Staff','Status','Date','Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : data.bookings.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No bookings found</td></tr>
            ) : data.bookings.map(b => (
              <tr key={b._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{b.customer?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{b.customer?.phone || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₹{b.price || 0}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{b.assignedStaff?.name || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(b.bookingDate)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(b)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                    {user.role === 'admin' && <button onClick={() => handleDelete(b._id)} className="text-red-500 hover:underline text-xs">Delete</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-4 border-t dark:border-gray-700 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>Total: {data.total}</span>
          <Pagination page={page} pages={data.pages} onPage={setPage} />
        </div>
      </div>

      {modal && (
        <Modal title={modal === 'add' ? 'New Booking' : 'Edit Booking'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Customer *</label>
              <select required value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name} - {c.phone}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Price</label>
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Assigned Staff</label>
              <select value={form.assignedStaff} onChange={e => setForm({ ...form, assignedStaff: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                <option value="">Select Staff</option>
                {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Booking Date</label>
              <input type="date" value={form.bookingDate} onChange={e => setForm({ ...form, bookingDate: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">
                {modal === 'add' ? 'Create Booking' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => setModal(null)} className="flex-1 border dark:border-gray-600 py-2 rounded-lg text-sm dark:text-gray-300">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Bookings;
