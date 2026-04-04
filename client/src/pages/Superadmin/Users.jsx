import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { UserCheck, X, Plus } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');

  // Mentor Assignment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedMentorModal, setSelectedMentorModal] = useState('');

  // Create User Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newRole, setNewRole] = useState('student');
  
  // Conditional Form State
  const [newDesignations, setNewDesignations] = useState(['staff']);
  const [newDepartment, setNewDepartment] = useState('');
  const [newMentor, setNewMentor] = useState('');
  const [selectedTeams, setSelectedTeams] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const qs = roleFilter ? `?role=${roleFilter}` : '';
      const [usersRes, staffRes, deptRes, teamsRes] = await Promise.all([
        api.get(`/users${qs}`),
        api.get('/users?role=staff'),
        api.get('/academic-departments'),
        api.get('/teams')
      ]);
      setUsers(usersRes.data);
      setStaffList(staffRes.data);
      setDepartments(deptRes.data);
      setTeams(teamsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [roleFilter]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newName || !newEmail || !newPassword || !newRole) return;
    
    if (newRole === 'staff' && newDesignations.length === 0) {
      return alert('Please select at least one designation for the staff member.');
    }
    
    try {
      const payload = {
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
        academicDepartmentId: newDepartment || null
      };

      if (newRole === 'staff') {
        payload.designations = newDesignations;
      }

      const res = await api.post('/users', payload);
      const createdUserId = res.data._id;

      // Follow up requests
      if (newRole === 'student' && newMentor) {
        await api.put(`/users/${createdUserId}/mentor`, { mentorId: newMentor });
      }

      if (newRole === 'staff' && selectedTeams.length > 0) {
        for (const teamId of selectedTeams) {
           await api.post(`/teams/${teamId}/members`, { userId: createdUserId });
        }
      }

      // Reset
      setNewName('');
      setNewEmail('');
      setNewPassword('123456');
      setNewRole('student');
      setNewDesignations(['staff']);
      setNewDepartment('');
      setNewMentor('');
      setSelectedTeams([]);
      fetchData();
      alert('User created successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleDesignationToggle = (val) => {
    setNewDesignations(prev => 
      prev.includes(val) 
        ? prev.filter(d => d !== val) 
        : [...prev, val]
    );
  };

  const handleTeamSelection = (e) => {
    const options = e.target.options;
    const values = [];
    for (let i = 0; i < options.length; i++) {
       if (options[i].selected) values.push(options[i].value);
    }
    setSelectedTeams(values);
  };

  const openMentorModal = (student) => {
    setSelectedStudent(student);
    setSelectedMentorModal(student.assignedMentorId?._id || '');
    setIsModalOpen(true);
  };

  const handleAssignMentor = async (e) => {
    e.preventDefault();
    if (!selectedMentorModal) return alert('Please select a mentor');
    try {
      await api.put(`/users/${selectedStudent._id}/mentor`, { mentorId: selectedMentorModal });
      setIsModalOpen(false);
      fetchData(); 
    } catch (error) {
      console.error('Failed to assign mentor', error);
      alert(error.response?.data?.message || 'Failed to assign mentor');
    }
  };

  if (loading && users.length === 0) return <div className="p-8">Loading directory...</div>;

  const mentorOptions = staffList.filter(s => s.designations && s.designations.includes('mentor'));

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">User Directory</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* CREATE USER FORM */}
        <div className="col-span-1 border border-gray-100 bg-white p-6 rounded-xl shadow-sm h-fit">
          <h3 className="text-base font-semibold text-gray-800 mb-4 tracking-tight">Create User</h3>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input type="text" value={newName} onChange={e=>setNewName(e.target.value)} required 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none text-sm font-normal"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" value={newEmail} onChange={e=>setNewEmail(e.target.value)} required 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none text-sm font-normal"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
              <select value={newRole} onChange={e=>setNewRole(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white">
                <option value="student">Student</option>
                <option value="staff">Staff</option>
              </select>
            </div>

            {/* SHARED DEPARTMENT FIELD */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Academic Department</label>
              <select value={newDepartment} onChange={e=>setNewDepartment(e.target.value)} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white">
                <option value="">-- None --</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
              </select>
            </div>

            {/* DYNAMIC STAFF FIELDS */}
            {newRole === 'staff' && (
              <>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Designations *</label>
                  <div className="space-y-2 text-sm text-gray-800">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" checked={newDesignations.includes('staff')} onChange={() => handleDesignationToggle('staff')} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span>Staff</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" checked={newDesignations.includes('hod')} onChange={() => handleDesignationToggle('hod')} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span>HOD</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" checked={newDesignations.includes('mentor')} onChange={() => handleDesignationToggle('mentor')} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span>Mentor</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" checked={newDesignations.includes('warden')} onChange={() => handleDesignationToggle('warden')} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span>Warden</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" checked={newDesignations.includes('principal')} onChange={() => handleDesignationToggle('principal')} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <span>Principal</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Admin Teams (Optional)</label>
                  <select multiple={true} value={selectedTeams} onChange={handleTeamSelection} 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white min-h-[80px]">
                    {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                  <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple</p>
                </div>
              </>
            )}

            {/* DYNAMIC STUDENT FIELDS */}
            {newRole === 'student' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign Mentor (Optional)</label>
                <select value={newMentor} onChange={e=>setNewMentor(e.target.value)} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white">
                  <option value="">-- None --</option>
                  {mentorOptions.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
            )}

            <button type="submit" className="w-full flex justify-center items-center py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition">
              <Plus size={18} className="mr-2" /> Create User
            </button>
          </form>
        </div>

        {/* USERS LIST */}
        <div className="col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 className="text-base font-semibold text-gray-800 tracking-tight">Directory List</h3>
            <select 
              value={roleFilter} 
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-white border border-gray-300 text-sm text-gray-700 py-1.5 px-3 rounded-lg outline-none"
            >
              <option value="">All Roles</option>
              <option value="superadmin">Superadmin</option>
              <option value="staff">Staff</option>
              <option value="student">Student</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">NAME/EMAIL</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Role Info</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Department/Mentor</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-xs font-normal text-gray-400">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm flex flex-col space-y-1">
                      <div className="flex items-center gap-1 flex-wrap w-[180px]">
                        <span className={`px-2 py-1 inline-flex text-xs leading-4 font-semibold rounded mr-1
                          ${user.role === 'superadmin' ? 'bg-purple-100 text-purple-800' : 
                            user.role === 'staff' ? 'bg-green-100 text-green-800' : 
                            'bg-blue-100 text-blue-800'}`}>
                          {user.role}
                        </span>
                        {user.role === 'staff' && user.designations && user.designations.map(des => (
                          <span key={des} className="text-gray-600 font-semibold uppercase tracking-tight bg-gray-100 px-1.5 py-0.5 rounded text-[10px] border border-gray-200">
                            {des}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-normal">
                      {user.academicDepartmentId ? (
                        <div className="text-sm font-normal text-gray-800">{user.academicDepartmentId.code}</div>
                      ) : <div className="text-gray-400 italic">No Dept</div>}

                      {user.role === 'student' && (
                        <div className="mt-1 text-xs">
                          <span className="font-medium text-gray-500">Mentor: </span>
                          {user.assignedMentorId ? <span className="font-semibold text-green-600">{user.assignedMentorId.name}</span> : <span className="text-red-400">Unassigned</span>}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {user.role === 'student' && (
                        <button onClick={() => openMentorModal(user)} className="text-blue-600 hover:text-blue-900 flex items-center bg-blue-50 px-2 py-1 rounded">
                          <UserCheck size={16} className="mr-1" /> Assign
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="p-8 text-center text-gray-500 italic">No users found.</div>}
          </div>
        </div>

      </div>

      {/* ASSIGN MENTOR MODAL */}
      {isModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Assign Mentor</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            
            <p className="text-gray-600 text-sm mb-4">
              Select a staff member to be the primary mentor for <span className="font-bold text-gray-800">{selectedStudent.name}</span>.
            </p>

            <form onSubmit={handleAssignMentor} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Staff Mentor</label>
                <select required value={selectedMentorModal} onChange={e => setSelectedMentorModal(e.target.value)} 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="" disabled>-- Choose Mentor --</option>
                  {mentorOptions.map(staff => (
                    <option key={staff._id} value={staff._id}>{staff.name} ({staff.email})</option>
                  ))}
                </select>
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-gray-600 font-medium hover:bg-gray-100 transition">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-white bg-blue-600 font-medium hover:bg-blue-700 transition shadow-sm">Save Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
