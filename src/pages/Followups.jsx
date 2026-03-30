import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { formatDate, STATUS_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';

const EMPTY = { customer: '', note: '', nextFollowupDate: '', status: 'Pending', staff: '' };

const Followups = () => {
  const [data, setData] = useState({ followups: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '' });
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [customers, setCustomers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFollowups = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/followups', { params: { page, limit: 10, ...filters } });
      setData(res);
    } finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchFollowups(); }, [fetchFollowups]);
  useEffect(() => {
    api.get('/customers', { params: { limit: 100 } }).then(r => setCustomers(r.data.customers));
    api.get('/users').then(r => setStaffList(r.data));
  }, []);

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (f) => {
    setSelected(f);
    setForm({ customer: f.customer?._id || '', note: f.note, nextFollowupDate: f.nextFollowupDate?.split('T')[0] || '', status: f.status, staff: f.staff?._id || '' });
    setModal('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') { await api.post('/followups', form); toast.success('Follow-up added'); }
      else { await api.put(`/followups/${selected._id}`, form); toast.success('Updated'); }
      setModal(null); fetchFollowups();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this follow-up?')) return;
    try { await api.delete(`/followups/${id}`); toast.success('Deleted'); fetchFollowups(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Follow-ups</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Follow-up</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow flex flex-wrap gap-3">
        {['Pending','Done','Overdue'].map(s => (
          <button key={s} onClick={() => setFilters({ status: filters.status === s ? '' : s })}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${filters.status === s ? 'bg-indigo-600 text-white border-indigo-600' : 'dark:border-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Customer','Staff','Note','Next Date','Status','Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : data.followups.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No follow-ups found</td></tr>
            ) : data.followups.map(f => (
              <tr key={f._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{f.customer?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{f.staff?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300 max-w-xs truncate">{f.note}</td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(f.nextFollowupDate)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[f.status]}`}>{f.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(f)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(f._id)} className="text-red-500 hover:underline text-xs">Delete</button>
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
        <Modal title={modal === 'add' ? 'Add Follow-up' : 'Edit Follow-up'} onClose={() => setModal(null)}>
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
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Staff</label>
              <select value={form.staff} onChange={e => setForm({ ...form, staff: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                <option value="">Select Staff</option>
                {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Note *</label>
              <textarea required value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} rows={3}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Next Follow-up Date</label>
              <input type="date" value={form.nextFollowupDate} onChange={e => setForm({ ...form, nextFollowupDate: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                {['Pending','Done','Overdue'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">
                {modal === 'add' ? 'Add Follow-up' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => setModal(null)} className="flex-1 border dark:border-gray-600 py-2 rounded-lg text-sm dark:text-gray-300">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Followups;
