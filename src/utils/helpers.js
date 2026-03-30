export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const exportToCSV = (data, filename) => {
  if (!data.length) return;
  const keys = Object.keys(data[0]);
  const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${row[k] ?? ''}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
};

export const STATUS_COLORS = {
  'New': 'bg-blue-100 text-blue-700',
  'Verified': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-red-100 text-red-700',
  'Deleted': 'bg-gray-100 text-gray-700',
  'Order Created': 'bg-blue-100 text-blue-700',
  'In Transit': 'bg-yellow-100 text-yellow-700',
  'Out For Delivery': 'bg-orange-100 text-orange-700',
  'Delivered': 'bg-green-100 text-green-700',
  'Undelivered': 'bg-red-100 text-red-700',
  'Attempt 1': 'bg-purple-100 text-purple-700',
  'Attempt 2': 'bg-purple-100 text-purple-700',
  'Attempt 3': 'bg-purple-100 text-purple-700',
  'RTO': 'bg-red-200 text-red-800',
  'Pending': 'bg-yellow-100 text-yellow-700',
  'Done': 'bg-green-100 text-green-700',
  'Overdue': 'bg-red-100 text-red-700',
  'active': 'bg-green-100 text-green-700',
  'inactive': 'bg-gray-100 text-gray-700',
};
