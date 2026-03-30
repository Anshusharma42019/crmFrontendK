import { useState } from 'react';
import api from '../services/api';
import { formatDate, STATUS_COLORS, exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';

const REPORT_TYPES = [
  { value: 'customers', label: 'Customer Report' },
  { value: 'bookings', label: 'Booking Report' },
  { value: 'deliveries', label: 'Delivery Report' },
  { value: 'staff-performance', label: 'Staff Performance' },
];

const Reports = () => {
  const [type, setType] = useState('customers');
  const [filters, setFilters] = useState({ staff: '', pincode: '', from: '', to: '' });
  const [data, setData] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  useState(() => { api.get('/users').then(r => setStaffList(r.data)); }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/reports', { params: { type, ...filters } });
      setData(res); setFetched(true);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const handleExport = () => {
    if (!data.length) return toast.error('No data to export');
    const flat = data.map(row => {
      const r = { ...row };
      if (r.customer) r.customer = r.customer.name || r.customer;
      if (r.assignedStaff) r.assignedStaff = r.assignedStaff.name || r.assignedStaff;
      if (r.staff) r.staff = r.staff.name || r.staff;
      delete r.__v; delete r.statusHistory;
      return r;
    });
    exportToCSV(flat, `${type}-report-${Date.now()}`);
  };

  const renderTable = () => {
    if (!fetched) return <p className="text-center text-gray-400 py-10">Run a report to see results</p>;
    if (!data.length) return <p className="text-center text-gray-400 py-10">No data found</p>;

    if (type === 'customers') return (
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
          <tr>{['Name','Phone','Age','Pincode','Price','Staff','Date'].map(h => <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y dark:divide-gray-700">
          {data.map(c => (
            <tr key={c._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-4 py-3 dark:text-white">{c.name}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.phone}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.age || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.pincode || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₹{c.price || 0}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.assignedStaff?.name || '-'}</td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(c.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (type === 'bookings') return (
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
          <tr>{['Customer','Phone','Price','Staff','Status','Date'].map(h => <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y dark:divide-gray-700">
          {data.map(b => (
            <tr key={b._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-4 py-3 dark:text-white">{b.customer?.name || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{b.customer?.phone || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₹{b.price || 0}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{b.assignedStaff?.name || '-'}</td>
              <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[b.status]}`}>{b.status}</span></td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(b.bookingDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (type === 'deliveries') return (
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
          <tr>{['Customer','Phone','Pincode','Staff','Status','Date'].map(h => <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y dark:divide-gray-700">
          {data.map(d => (
            <tr key={d._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-4 py-3 dark:text-white">{d.customer?.name || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.customer?.phone || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.customer?.pincode || '-'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.assignedStaff?.name || '-'}</td>
              <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[d.status]}`}>{d.status}</span></td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(d.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (type === 'staff-performance') return (
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
          <tr>{['Staff','Total','Delivered','RTO','Success %'].map(h => <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y dark:divide-gray-700">
          {data.map((d, i) => (
            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-4 py-3 dark:text-white">{d.staff?.name || 'Unassigned'}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.total}</td>
              <td className="px-4 py-3 text-green-600">{d.delivered}</td>
              <td className="px-4 py-3 text-red-500">{d.rto}</td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.total ? ((d.delivered / d.total) * 100).toFixed(1) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Reports & Analytics</h2>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow space-y-3">
        <div className="flex flex-wrap gap-3">
          {REPORT_TYPES.map(r => (
            <button key={r.value} onClick={() => { setType(r.value); setData([]); setFetched(false); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${type === r.value ? 'bg-indigo-600 text-white border-indigo-600' : 'dark:border-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {type !== 'staff-performance' && (
            <select value={filters.staff} onChange={e => setFilters({ ...filters, staff: e.target.value })}
              className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
              <option value="">All Staff</option>
              {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          )}
          {type === 'customers' && (
            <input value={filters.pincode} onChange={e => setFilters({ ...filters, pincode: e.target.value })} placeholder="Pincode"
              className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm w-28 dark:bg-gray-700 dark:text-white focus:outline-none" />
          )}
          <input type="date" value={filters.from} onChange={e => setFilters({ ...filters, from: e.target.value })}
            className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
          <input type="date" value={filters.to} onChange={e => setFilters({ ...filters, to: e.target.value })}
            className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
          <button onClick={fetchReport} disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {loading ? 'Loading...' : 'Run Report'}
          </button>
          <button onClick={handleExport} className="border dark:border-gray-600 dark:text-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
        {renderTable()}
        {fetched && data.length > 0 && (
          <div className="p-4 border-t dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
            Total records: {data.length}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
