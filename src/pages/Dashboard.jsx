import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import api from '../services/api';
import StatCard from '../components/StatCard';
import { Users, ClipboardList, CalendarDays, Clock, CheckCircle, RotateCcw } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>;

  const chartData = {
    labels: stats?.monthlyData?.map(d => MONTHS[d._id.month - 1]) || [],
    datasets: [{
      label: 'Deliveries',
      data: stats?.monthlyData?.map(d => d.count) || [],
      borderColor: 'rgba(99,102,241,1)',
      backgroundColor: 'rgba(99,102,241,0.15)',
      pointBackgroundColor: 'rgba(99,102,241,1)',
      pointRadius: 5,
      tension: 0.4,
      fill: true,
    }],
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={stats?.totalCustomers} icon={Users} color="bg-indigo-500" />
        <StatCard title="Total Bookings" value={stats?.totalBookings} icon={ClipboardList} color="bg-purple-500" />
        <StatCard title="Today's Bookings" value={stats?.todayBookings} icon={CalendarDays} color="bg-blue-500" />
        <StatCard title="Pending Deliveries" value={stats?.pendingDeliveries} icon={Clock} color="bg-yellow-500" />
        <StatCard title="Delivered" value={stats?.delivered} icon={CheckCircle} color="bg-green-500" />
        <StatCard title="RTO %" value={`${stats?.rtoPercent}%`} icon={RotateCcw} color="bg-red-500" />
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-white mb-4">Monthly Deliveries</h3>
        {stats?.monthlyData?.length > 0
          ? <Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          : <p className="text-gray-400 text-center py-8">No delivery data yet</p>}
      </div>
    </div>
  );
};

export default Dashboard;
