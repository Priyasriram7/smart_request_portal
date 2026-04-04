import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Activity, CheckCircle, XCircle, Clock } from 'lucide-react';
import useAnalyticsStore from '../../store/analyticsStore';

const AnimatedNumber = ({ value }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    const duration = 1000; // 1s animation

    const animateCount = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const currentCount = Math.min(Math.floor((progress / duration) * value), value);
      
      setCount(currentCount);

      if (progress < duration && value > 0) {
        requestAnimationFrame(animateCount);
      } else {
        setCount(value);
      }
    };

    if (value > 0) {
      requestAnimationFrame(animateCount);
    } else {
      setCount(0);
    }
  }, [value]);

  return <span>{count}</span>;
};

const SuperadminDashboard = () => {
  const { 
    analyticsData, 
    filter, 
    setFilter, 
    fetchAnalytics, 
    loading, 
    error 
  } = useAnalyticsStore();

  useEffect(() => {
    fetchAnalytics(filter);
  }, [filter, fetchAnalytics]);

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="font-bold text-sm">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const pieData = analyticsData?.approvalStats ? [
    { name: 'Approved', value: analyticsData.approvalStats.approved },
    { name: 'Rejected', value: analyticsData.approvalStats.rejected }
  ] : [];

  const COLORS = ['#10B981', '#EF4444']; // Green, Red

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Analytics Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of all requests and resolution rates</p>
        </div>
        
        <select 
          value={filter} 
          onChange={handleFilterChange}
          className="bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : analyticsData ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            
            {/* Total Requests Card */}
            <div className="bg-blue-50/50 rounded-xl shadow-sm border border-blue-100 p-6 flex flex-col transition-transform hover:scale-105">
              <div className="flex items-center justify-between">
                <h3 className="text-blue-800 font-medium">Total Requests</h3>
                <div className="p-2 bg-blue-100 rounded-lg"><Activity size={20} className="text-blue-600"/></div>
              </div>
              <p className="text-4xl font-bold text-blue-700 mt-4">
                <AnimatedNumber value={analyticsData.totalRequests || 0} />
              </p>
            </div>

            {/* Approved Card */}
            <div className="bg-green-50/50 rounded-xl shadow-sm border border-green-100 p-6 flex flex-col transition-transform hover:scale-105">
              <div className="flex items-center justify-between">
                <h3 className="text-green-800 font-medium">Approved</h3>
                <div className="p-2 bg-green-100 rounded-lg"><CheckCircle size={20} className="text-green-600"/></div>
              </div>
              <p className="text-4xl font-bold text-green-700 mt-4">
                <AnimatedNumber value={analyticsData.totalApproved || 0} />
              </p>
            </div>

            {/* Rejected Card */}
            <div className="bg-red-50/50 rounded-xl shadow-sm border border-red-100 p-6 flex flex-col transition-transform hover:scale-105">
              <div className="flex items-center justify-between">
                <h3 className="text-red-800 font-medium">Rejected</h3>
                <div className="p-2 bg-red-100 rounded-lg"><XCircle size={20} className="text-red-600"/></div>
              </div>
              <p className="text-4xl font-bold text-red-700 mt-4">
                <AnimatedNumber value={analyticsData.totalRejected || 0} />
              </p>
            </div>

            {/* Pending Card */}
            <div className="bg-yellow-50/50 rounded-xl shadow-sm border border-yellow-100 p-6 flex flex-col transition-transform hover:scale-105">
              <div className="flex items-center justify-between">
                <h3 className="text-yellow-800 font-medium">Pending</h3>
                <div className="p-2 bg-yellow-100 rounded-lg"><Clock size={20} className="text-yellow-600"/></div>
              </div>
              <p className="text-4xl font-bold text-yellow-700 mt-4">
                <AnimatedNumber value={analyticsData.totalPending || 0} />
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Chart 1: Bar Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Requests Per Category</h3>
              <div className="h-80">
                {analyticsData.categoryStats?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.categoryStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="categoryName" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} allowDecimals={false} />
                      <Tooltip 
                        cursor={{fill: '#F3F4F6'}} 
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                      />
                      <Bar dataKey="total" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">No data available for this period</div>
                )}
              </div>
            </div>

            {/* Chart 2: Pie Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Approval vs Rejection Rate</h3>
              <div className="h-80">
                {pieData.reduce((acc, curr) => acc + curr.value, 0) > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={120}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">No approval/rejection data available</div>
                )}
              </div>
            </div>

          </div>
        </>
      ) : null}
    </div>
  );
};

export default SuperadminDashboard;
