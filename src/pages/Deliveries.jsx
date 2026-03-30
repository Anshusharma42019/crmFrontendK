import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatCard from '../components/StatCard';
import { formatDate, STATUS_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, CalendarDays, Package, RotateCcw } from 'lucide-react';

const DELIVERY_STATUSES = ['Order Created','In Transit','Out For Delivery','Delivered','Undelivered','Attempt 1','Attempt 2','Attempt 3','RTO'];

const Deliveries = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ deliveries: [], total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', staff: '', from: '', to: '' });
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [statusForm, setStatusForm] = useState({ status: '', note: '' });
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDeliveries = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/deliveries', { params: { page, limit: 10, ...filters } });
      setData(res);
    } finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchDeliveries(); }, [fetchDeliveries]);
  useEffect(() => {
    api.get('/deliveries/stats').then(r => setStats(r.data));
    api.get('/users').then(r => setStaffList(r.data));
  }, []);

  const openUpdate = (d) => { setSelected(d); setStatusForm({ status: d.status, note: '' }); setModal('status'); };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/deliveries/${selected._id}/status`, statusForm);
      toast.success('Status updated');
      setModal(null); fetchDeliveries();
      api.get('/deliveries/stats').then(r => setStats(r.data));
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Delivery Tracking</h2>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Today Delivered" value={stats.todayDelivered} icon={CheckCircle} color="bg-green-500" />
          <StatCard title="Yesterday" value={stats.yesterdayDelivered} icon={CalendarDays} color="bg-blue-500" />
          <StatCard title="Monthly" value={stats.monthDelivered} icon={Package} color="bg-indigo-500" />
          <StatCard title="RTO %" value={`${stats.rtoPercent}%`} icon={RotateCcw} color="bg-red-500" />
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow flex flex-wrap gap-3">
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
          <option value="">All Status</option>
          {DELIVERY_STATUSES.map(s => <option key={s}>{s}</option>)}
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
            <tr>{['Customer','Phone','Address','Staff','Status','Created','Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : data.deliveries.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No deliveries found</td></tr>
            ) : data.deliveries.map(d => (
              <tr key={d._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{d.customer?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.customer?.phone || '-'}</td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-xs truncate">{d.customer?.address || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.assignedStaff?.name || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[d.status]}`}>{d.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(d.createdAt)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => openUpdate(d)} className="text-indigo-600 hover:underline text-xs">Update</button>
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

      {modal === 'status' && (
        <Modal title="Update Delivery Status" onClose={() => setModal(null)}>
          <div className="mb-3 text-sm text-gray-600 dark:text-gray-400">
            Customer: <strong className="text-gray-800 dark:text-white">{selected?.customer?.name}</strong>
          </div>
          <form onSubmit={handleStatusUpdate} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status *</label>
              <select required value={statusForm.status} onChange={e => setStatusForm({ ...statusForm, status: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {DELIVERY_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Note</label>
              <textarea value={statusForm.note} onChange={e => setStatusForm({ ...statusForm, note: e.target.value })} rows={3}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            {selected?.statusHistory?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">History</p>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {selected.statusHistory.map((h, i) => (
                    <div key={i} className="text-xs text-gray-500 dark:text-gray-400 flex gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-xs ${STATUS_COLORS[h.status]}`}>{h.status}</span>
                      <span>{formatDate(h.updatedAt)}</span>
                      {h.note && <span>- {h.note}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">Update Status</button>
              <button type="button" onClick={() => setModal(null)} className="flex-1 border dark:border-gray-600 py-2 rounded-lg text-sm dark:text-gray-300">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Deliveries;
