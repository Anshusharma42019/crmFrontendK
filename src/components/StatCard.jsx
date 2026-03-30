const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className={`rounded-xl p-5 text-white shadow-md ${color}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm opacity-80">{title}</p>
        <p className="text-3xl font-bold mt-1">{value ?? 0}</p>
      </div>
      <Icon size={36} className="opacity-70" />
    </div>
  </div>
);

export default StatCard;
