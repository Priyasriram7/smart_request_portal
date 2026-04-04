import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { Plus, Trash2, UserPlus } from 'lucide-react';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Create Dept State
  const [newDeptName, setNewDeptName] = useState('');
  
  // Add Member State
  const [selectedDept, setSelectedDept] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState('');

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await api.get('/teams');
      setTeams(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      const res = await api.get('/users?role=staff');
      setStaffList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchStaff();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    try {
      await api.post('/teams', { name: newDeptName });
      setNewDeptName('');
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create team');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedDept || !selectedStaff) return;
    try {
      await api.post(`/teams/${selectedDept}/members`, { userId: selectedStaff });
      setSelectedDept(null);
      setSelectedStaff('');
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (deptId, userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await api.delete(`/teams/${deptId}/members/${userId}`);
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) return <div className="p-8">Loading teams...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Teams Management</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="col-span-1 space-y-6">
          {/* Create Team Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-4 tracking-tight">Create Team</h3>
            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Name *</label>
                <input
                  type="text"
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <button type="submit" className="w-full flex justify-center items-center py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                <Plus size={18} className="mr-2" /> Add Team
              </button>
            </form>
          </div>

          {/* Add Staff Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-4 tracking-tight">Add Staff to Team</h3>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Team *</label>
                <select 
                  value={selectedDept || ''} 
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  required
                >
                  <option value="" disabled>Choose...</option>
                  {teams.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Staff *</label>
                <select 
                  value={selectedStaff} 
                  onChange={(e) => setSelectedStaff(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  required
                >
                  <option value="" disabled>Choose staff...</option>
                  {staffList.map(s => <option key={s._id} value={s._id}>{s.name} ({s.email})</option>)}
                </select>
              </div>
              <button type="submit" className="w-full flex justify-center items-center py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                <UserPlus size={18} className="mr-2" /> Add Member
              </button>
            </form>
          </div>
        </div>

        <div className="col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-gray-800 tracking-tight">Existing Teams</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {teams.length === 0 ? (
                <p className="p-6 text-gray-500 text-center italic">No teams created yet.</p>
              ) : (
                teams.map(dept => (
                  <div key={dept._id} className="p-6">
                    <h4 className="text-base font-semibold text-gray-800 mb-4">{dept.name}</h4>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                      <h5 className="text-sm font-semibold text-gray-600 mb-3">Staff Members ({dept.members?.length || 0})</h5>
                      {dept.members && dept.members.length > 0 ? (
                        <ul className="space-y-2">
                          {dept.members.map(member => (
                            <li key={member._id} className="flex justify-between items-center bg-white p-2 rounded border border-gray-200 shadow-sm">
                              <div>
                                <span className="font-medium text-gray-800">{member.name}</span>
                                <span className="text-sm text-gray-500 ml-2">{member.email}</span>
                              </div>
                              <button onClick={() => handleRemoveMember(dept._id, member._id)} className="text-red-500 hover:text-red-700 p-1">
                                <Trash2 size={16} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-400 italic">No members assigned.</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Teams;
