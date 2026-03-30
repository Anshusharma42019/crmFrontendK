import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const EMPTY = { name: '', phone: '', age: '', address: '', pincode: '', price: '', remarks: '', assignedStaff: '' };

const Customers = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ customers: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ staff: '', pincode: '', from: '', to: '' });
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, ...filters };
      const { data: res } = await api.get('/customers', { params });
      setData(res);
    } finally { setLoading(false); }
  }, [page, search, filters]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);
  useEffect(() => { api.get('/users').then(r => setStaffList(r.data)); }, []);

  const openAdd = () => { setForm(EMPTY); setFiles([]); setModal('add'); };
  const openEdit = (c) => { setSelected(c); setForm({ name: c.name, phone: c.phone, age: c.age || '', address: c.address || '', pincode: c.pincode || '', price: c.price || '', remarks: c.remarks || '', assignedStaff: c.assignedStaff?._id || '' }); setModal('edit'); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        files.forEach(f => fd.append('images', f));
        await api.post('/customers', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Customer added');
      } else {
        await api.put(`/customers/${selected._id}`, form);
        toast.success('Customer updated');
      }
      setModal(null); fetchCustomers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    try { await api.delete(`/customers/${id}`); toast.success('Deleted'); fetchCustomers(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Customers</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Customer</button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow flex flex-wrap gap-3">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search name/phone..."
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm flex-1 min-w-40 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        {user.role === 'admin' && (
          <select value={filters.staff} onChange={e => setFilters({ ...filters, staff: e.target.value })}
            className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
            <option value="">All Staff</option>
            {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        )}
        <input value={filters.pincode} onChange={e => setFilters({ ...filters, pincode: e.target.value })} placeholder="Pincode"
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm w-28 dark:bg-gray-700 dark:text-white focus:outline-none" />
        <input type="date" value={filters.from} onChange={e => setFilters({ ...filters, from: e.target.value })}
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
        <input type="date" value={filters.to} onChange={e => setFilters({ ...filters, to: e.target.value })}
          className="border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none" />
        <button onClick={() => { setFilters({ staff: '', pincode: '', from: '', to: '' }); setSearch(''); }}
          className="text-sm text-gray-500 hover:text-red-500">Clear</button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Name','Phone','Age','Address','Pincode','Price','Remarks','Staff','Date','Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {loading ? (
              <tr><td colSpan={10} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : data.customers.length === 0 ? (
              <tr><td colSpan={10} className="text-center py-10 text-gray-400">No customers found</td></tr>
            ) : data.customers.map(c => (
              <tr key={c._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{c.name}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.phone}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.age || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.address || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.pincode || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₹{c.price || 0}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.remarks || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.assignedStaff?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(c.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(c)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                    {user.role === 'admin' && <button onClick={() => handleDelete(c._id)} className="text-red-500 hover:underline text-xs">Delete</button>}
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
        <Modal title={modal === 'add' ? 'Add Customer' : 'Edit Customer'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            {[['name','Name',true],['phone','Phone',true],['age','Age'],['address','Address'],['pincode','Pincode'],['price','Price'],['remarks','Remarks']].map(([key, label, req]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}{req && ' *'}</label>
                <input required={!!req} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Assigned Staff</label>
              <select value={form.assignedStaff} onChange={e => setForm({ ...form, assignedStaff: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                <option value="">Select Staff</option>
                {staffList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            {modal === 'add' && (
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Images</label>
                <input type="file" multiple accept="image/*" onChange={e => setFiles(Array.from(e.target.files))}
                  className="w-full text-sm text-gray-500 dark:text-gray-400" />
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">
                {modal === 'add' ? 'Add Customer' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => setModal(null)} className="flex-1 border dark:border-gray-600 py-2 rounded-lg text-sm dark:text-gray-300">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Customers;
