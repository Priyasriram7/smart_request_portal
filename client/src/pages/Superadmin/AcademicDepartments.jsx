import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { Plus, UserPlus } from 'lucide-react';

const AcademicDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Create Dept State
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptCode, setNewDeptCode] = useState('');
  
  // Assign HOD State
  const [hodList, setHodList] = useState([]);
  const [selectedHod, setSelectedHod] = useState({});

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/academic-departments');
      setDepartments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHods = async () => {
    try {
      // Fetch only staff, and typically frontend filters by designation or we just show all staff
      const res = await api.get('/users?role=staff');
      // Filter for those with designation 'hod' in the array
      setHodList(res.data.filter(u => u.designations && u.designations.includes('hod')));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchHods();
  }, []);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    if (!newDeptName.trim() || !newDeptCode.trim()) return;
    try {
      await api.post('/academic-departments', { name: newDeptName, code: newDeptCode.toUpperCase() });
      setNewDeptName('');
      setNewDeptCode('');
      fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create department');
    }
  };

  const handleAssignHod = async (deptId) => {
    const hodId = selectedHod[deptId];
    if (!hodId) {
      alert('Please select an HOD first.');
      return;
    }
    try {
      await api.put(`/academic-departments/${deptId}/hod`, { hodId });
      fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign HOD');
    }
  };

  const handleHodSelectChange = (deptId, userId) => {
    setSelectedHod({ ...selectedHod, [deptId]: userId });
  };

  if (loading) return <div className="p-8">Loading academic departments...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Academic Departments</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="col-span-1 space-y-6">
          {/* Create Dept Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-4 tracking-tight">Create Department</h3>
            <form onSubmit={handleCreateDepartment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department Code *</label>
                <input
                  type="text"
                  value={newDeptCode}
                  onChange={(e) => setNewDeptCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CSE"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <button type="submit" className="w-full flex justify-center items-center py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                <Plus size={18} className="mr-2" /> Add Department
              </button>
            </form>
          </div>
        </div>

        <div className="col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-gray-800 tracking-tight">Existing Departments</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {departments.length === 0 ? (
                <p className="p-6 text-gray-500 text-center italic">No departments created yet.</p>
              ) : (
                departments.map(dept => (
                  <div key={dept._id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h4 className="text-base font-semibold text-gray-800">{dept.name}</h4>
                      <p className="text-sm font-normal text-gray-500 uppercase">{dept.code}</p>
                      <div className="mt-2">
                        {dept.hodId ? (
                          <span className="text-sm text-green-600 font-medium">
                            👨‍🏫 HOD: {dept.hodId.name} ({dept.hodId.email})
                          </span>
                        ) : (
                          <span className="text-sm text-red-500 font-medium">
                            ⚠️ No HOD Assigned
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex bg-gray-50 p-3 rounded-lg border border-gray-200 gap-2 items-center w-full md:w-auto">
                      <select 
                        value={selectedHod[dept._id] || ''} 
                        onChange={(e) => handleHodSelectChange(dept._id, e.target.value)}
                        className="flex-1 min-w-[150px] px-3 py-2 text-sm border border-gray-300 rounded bg-white outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="" disabled>Select HOD...</option>
                        {dept.hodId && <option value={dept.hodId._id}>Current: {dept.hodId.name}</option>}
                        {hodList.map(h => (
                          <option key={h._id} value={h._id}>{h.name}</option>
                        ))}
                      </select>
                      <button 
                        onClick={() => handleAssignHod(dept._id)}
                        className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium whitespace-nowrap"
                      >
                        Assign
                      </button>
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

export default AcademicDepartments;
