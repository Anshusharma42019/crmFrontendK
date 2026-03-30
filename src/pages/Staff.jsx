import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { formatDate, STATUS_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';

const EMPTY = { name: '', email: '', phone: '', password: '', role: 'staff', status: 'active' };

const Staff = () => {
  const [staff, setStaff] = useState([]);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get('/users'); setStaff(data); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStaff(); }, [fetchStaff]);

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (s) => {
    setSelected(s);
    setForm({ name: s.name, email: s.email, phone: s.phone || '', password: '', role: s.role, status: s.status });
    setModal('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (modal === 'edit' && !payload.password) delete payload.password;
      if (modal === 'add') { await api.post('/users', payload); toast.success('Staff added'); }
      else { await api.put(`/users/${selected._id}`, payload); toast.success('Staff updated'); }
      setModal(null); fetchStaff();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this staff member?')) return;
    try { await api.delete(`/users/${id}`); toast.success('Deleted'); fetchStaff(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Staff Management</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Staff</button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Name','Email','Phone','Role','Status','Joined','Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : staff.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No staff found</td></tr>
            ) : staff.map(s => (
              <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{s.name}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{s.email}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{s.phone || '-'}</td>
                <td className="px-4 py-3">
                  <span className="capitalize px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">{s.role}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[s.status]}`}>{s.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(s.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(s._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'add' ? 'Add Staff' : 'Edit Staff'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            {[['name','Name',true,'text'],['email','Email',true,'email'],['phone','Phone',false,'tel'],['password', modal === 'add' ? 'Password *' : 'New Password (leave blank to keep)', modal === 'add', 'password']].map(([key, label, req, type]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
                <input type={type} required={!!req} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border dark:border-gray-600 rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:text-white focus:outline-none">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">
                {modal === 'add' ? 'Add Staff' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => setModal(null)} className="flex-1 border dark:border-gray-600 py-2 rounded-lg text-sm dark:text-gray-300">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Staff;
