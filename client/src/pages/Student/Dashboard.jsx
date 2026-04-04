import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import { FileText, ArrowRight, Search, Clock } from 'lucide-react';
import useRequestStore from '../../store/requestStore';
import RequestCard from '../../components/RequestCard';

const StudentDashboard = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { requests, fetchRequests } = useRequestStore();

  const recentActivity = requests.slice(0, 3);

  const getCategoryStyle = (name) => {
    const n = name.toLowerCase();
    if (n.includes('leave')) return { desc: 'Apply for official time off', time: 'Usually resolved in 2 days', bg: 'bg-indigo-50', text: 'text-indigo-600' };
    if (n.includes('hall')) return { desc: 'Request exam hall tickets', time: 'Usually resolved in 1 day', bg: 'bg-purple-50', text: 'text-purple-600' };
    if (n.includes('bonafide')) return { desc: 'Request official certificate', time: 'Usually resolved in 3 days', bg: 'bg-teal-50', text: 'text-teal-600' };
    return { desc: 'Submit a new request application', time: 'Processing time varies', bg: 'bg-blue-50', text: 'text-blue-600' };
  };

  const filteredCategories = categories.filter(cat => {
    return cat.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/student/categories');
        setCategories(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
    fetchRequests('student');
  }, [fetchRequests]);

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Loading available request types...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-12 animate-fade-in px-4 md:px-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8 uppercase">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Available Requests</h1>
          <p className="text-slate-500 text-sm font-medium normal-case">Select a category below to submit a new application or request.</p>
        </div>
        <div className="relative w-full md:w-80 group normal-case">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-11 shadow-sm h-11"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCategories.map((cat, idx) => {
          const style = getCategoryStyle(cat.name);
          return (
            <Link 
              key={cat._id} 
              to={`/student/requests/new/${cat._id}`} 
              className="group relative"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className={`h-full bg-white rounded-3xl border border-slate-100 p-7 transition-all duration-500 group-hover:border-blue-200/50 group-hover:shadow-2xl group-hover:shadow-blue-500/10 flex flex-col relative overflow-hidden`}>
                <div className={`absolute -right-4 -top-4 w-24 h-24 ${style.bg} rounded-full opacity-0 group-hover:opacity-40 transition-opacity blur-2xl`} />
                
                <div className={`w-14 h-14 ${style.bg} ${style.text} rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-white group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                  <FileText size={28} />
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-sm font-medium text-slate-400 mb-6 leading-relaxed text-xs">{style.desc}</p>
                
                {cat.teamId && (
                  <div className="mb-6">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">Handling Team</span>
                    <div className="inline-flex items-center space-x-2 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-xs font-semibold text-slate-600">{cat.teamId.name}</span>
                    </div>
                  </div>
                )}
                
                <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center text-[11px] text-slate-400 font-bold bg-slate-50/50 px-3 py-1.5 rounded-lg border border-slate-100/50 uppercase tracking-wider">
                    <Clock size={14} className="mr-2 text-slate-300" /> {style.time}
                  </div>
                  <div className={`flex items-center ${style.text} font-bold text-xs uppercase tracking-wider`}>
                    Apply <ArrowRight size={16} className="ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
        {filteredCategories.length === 0 && (
          <div className="col-span-full py-20 bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4">
              <FileText size={32} className="text-slate-300" />
            </div>
            <p className="text-slate-500 font-bold">No matching categories found</p>
            <p className="text-slate-400 text-sm mt-1">Try a different search term</p>
          </div>
        )}
      </div>

      {recentActivity.length > 0 && (
        <div className="pt-12 mt-12 border-t border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Recent Activity</h2>
            <Link to="/student/requests/all" className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-2">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
            {recentActivity.map((req, idx) => (
               <div key={req._id} className="animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                 <RequestCard request={req} rolePath="student" />
               </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
