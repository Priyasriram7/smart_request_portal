import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { ClipboardList, CheckCircle, XCircle, Clock, Activity, TrendingUp } from 'lucide-react';
import useStaffAnalyticsStore from '../../store/staffAnalyticsStore';

const AnimatedNumber = ({ value }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    const duration = 1000;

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

const StaffAnalytics = () => {
  const { 
    analyticsData, 
    filter, 
    setFilter, 
    fetchAnalytics, 
    loading, 
    error 
  } = useStaffAnalyticsStore();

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
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="font-bold text-[11px]">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const pieData = analyticsData?.approvalStats ? [
    { name: 'Approved', value: analyticsData.approvalStats.approved },
    { name: 'Rejected', value: analyticsData.approvalStats.rejected }
  ] : [];

  const COLORS = ['#10B981', '#EF4444'];

  return (
    <div className="max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 pb-6 border-b border-slate-200 gap-6 uppercase">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
             <TrendingUp className="text-blue-600" size={32} />
             Performance Insights
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1 normal-case italic">Monitor your processing metrics and category distribution.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-1 rounded-2xl border border-slate-100 shadow-sm normal-case">
           <span className="text-[10px] font-bold text-slate-400 ml-3 uppercase tracking-widest leading-none">Timeframe</span>
           <select 
             value={filter} 
             onChange={handleFilterChange}
             className="bg-slate-50 border-none text-slate-700 py-2 pl-3 pr-8 rounded-xl focus:ring-0 font-bold text-xs cursor-pointer hover:bg-slate-100 transition-colors"
           >
             <option value="daily">Daily View</option>
             <option value="weekly">Weekly View</option>
             <option value="monthly">Monthly View</option>
           </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-5 rounded-2xl mb-8 border border-red-100 shadow-sm animate-fade-in font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-96 items-center justify-center">
           <div className="flex flex-col items-center space-y-4">
             <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
             <p className="text-slate-500 font-medium animate-pulse">Analyzing your data...</p>
           </div>
        </div>
      ) : analyticsData ? (
        <>
          {/* Stats Cards Cluster */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            
            <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors" />
               <div className="flex items-center justify-between mb-4">
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Requests</p>
                 <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:rotate-12 transition-transform shadow-sm border border-blue-100/50"><ClipboardList size={22} /></div>
               </div>
               <h2 className="text-4xl font-extrabold text-slate-900 leading-none">
                 <AnimatedNumber value={analyticsData.totalAssigned || 0} />
               </h2>
               <p className="text-[10px] text-slate-400 mt-3 font-semibold normal-case underline underline-offset-4 decoration-blue-200">Across all active categories</p>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors" />
               <div className="flex items-center justify-between mb-4">
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">Approved</p>
                 <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform shadow-sm border border-emerald-100/50"><CheckCircle size={22} /></div>
               </div>
               <h2 className="text-4xl font-extrabold text-slate-900 leading-none">
                 <AnimatedNumber value={analyticsData.totalApproved || 0} />
               </h2>
               <p className="text-[10px] text-slate-400 mt-3 font-semibold normal-case underline underline-offset-4 decoration-emerald-200">Finalized and authorized</p>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/5 rounded-full blur-2xl group-hover:bg-red-500/10 transition-colors" />
               <div className="flex items-center justify-between mb-4">
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">Rejected</p>
                 <div className="p-2.5 bg-red-50 text-red-600 rounded-xl group-hover:scale-110 transition-transform shadow-sm border border-red-100/50"><XCircle size={22} /></div>
               </div>
               <h2 className="text-4xl font-extrabold text-slate-900 leading-none">
                 <AnimatedNumber value={analyticsData.totalRejected || 0} />
               </h2>
               <p className="text-[10px] text-slate-400 mt-3 font-semibold normal-case underline underline-offset-4 decoration-red-200">Returned with feedback</p>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl group-hover:bg-orange-500/10 transition-colors" />
               <div className="flex items-center justify-between mb-4">
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">In Progress</p>
                 <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl group-hover:scale-110 transition-transform shadow-sm border border-orange-100/50"><Activity size={22} /></div>
               </div>
               <h2 className="text-4xl font-extrabold text-slate-900 leading-none">
                 <AnimatedNumber value={analyticsData.totalInProgress || 0} />
               </h2>
               <p className="text-[10px] text-slate-400 mt-3 font-semibold normal-case underline underline-offset-4 decoration-orange-200">Awaiting your final input</p>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors" />
               <div className="flex items-center justify-between mb-4">
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">Pending Actions</p>
                 <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform shadow-sm border border-indigo-100/50"><Clock size={22} /></div>
               </div>
               <h2 className="text-4xl font-extrabold text-slate-900 leading-none">
                 <AnimatedNumber value={analyticsData.totalPending || 0} />
               </h2>
               <p className="text-[10px] text-slate-400 mt-3 font-semibold normal-case underline underline-offset-4 decoration-indigo-200">Fresh items in your queue</p>
            </div>

            <div className="bg-slate-900 rounded-3xl p-7 border border-slate-800 shadow-2xl shadow-slate-900/10 transition-all group overflow-hidden relative">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
               <div className="flex items-center justify-between mb-4">
                 <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-none">Upcoming Queue</p>
                 <div className="p-2.5 bg-white/10 text-slate-400 rounded-xl group-hover:translate-x-1 transition-transform border border-white/5"><TrendingUp size={20} /></div>
               </div>
               <h2 className="text-4xl font-extrabold text-white leading-none">
                 <AnimatedNumber value={analyticsData.totalUpcoming || 0} />
               </h2>
               <p className="text-[11px] text-blue-400 mt-3 font-bold normal-case">Waiting for previous steps</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Chart 1: Bar Chart */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest leading-none">Distribution by Category</h3>
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><BarChart size={16} /></div>
              </div>
              <div className="h-80">
                {analyticsData.categoryStats?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.categoryStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="categoryName" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }} allowDecimals={false} />
                      <Tooltip 
                        cursor={{fill: '#F8FAFC'}} 
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px'}} 
                      />
                      <Bar dataKey="total" fill="#2563EB" radius={[8, 8, 0, 0]} barSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300 font-bold uppercase text-[10px] tracking-widest">No structural data available</div>
                )}
              </div>
            </div>

            {/* Chart 2: Pie Chart */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
               <div className="flex items-center justify-between mb-10">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest leading-none">Resolution Ratio</h3>
                <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center"><PieChart size={16} /></div>
              </div>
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
                        innerRadius={60}
                        outerRadius={110}
                        paddingAngle={8}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={8} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px'}} 
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300 font-bold uppercase text-[10px] tracking-widest">Awaiting first resolutions</div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default StaffAnalytics;
