import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { Plus, Trash2, X, Edit } from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [teams, setTeams] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [editCategoryId, setEditCategoryId] = useState(null);
  
  // Dynamic Fields
  const [fields, setFields] = useState([{ label: '', type: 'text', options: '', required: false }]);
  
  // Approval Chain
  const [approvalChain, setApprovalChain] = useState([{ 
    level: 1, 
    approverType: 'mentor', 
    approverId: '', 
    teamId: '' 
  }]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catRes, deptRes, staffRes] = await Promise.all([
        api.get('/categories'),
        api.get('/teams'),
        api.get('/users?role=staff')
      ]);
      setCategories(catRes.data);
      setTeams(deptRes.data);
      setStaffList(staffRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddField = () => setFields([...fields, { label: '', type: 'text', options: '', required: false }]);
  const handleRemoveField = (idx) => setFields(fields.filter((_, i) => i !== idx));
  const handleFieldChange = (idx, key, value) => {
    const newFields = [...fields];
    newFields[idx][key] = value;
    setFields(newFields);
  };

  const handleAddLevel = () => {
    setApprovalChain([
      ...approvalChain, 
      { level: approvalChain.length + 1, approverType: 'mentor', approverId: '', teamId: '' }
    ]);
  };
  
  const handleRemoveLevel = (idx) => {
    const newChain = approvalChain.filter((_, i) => i !== idx).map((item, i) => ({ ...item, level: i + 1 }));
    setApprovalChain(newChain);
  };

  const handleChainChange = (idx, key, value) => {
    const newChain = [...approvalChain];
    newChain[idx][key] = value;
    
    // Reset specific fields when approver type changes
    if (key === 'approverType') {
      newChain[idx].approverId = '';
      newChain[idx].teamId = '';
    }
    
    setApprovalChain(newChain);
  };

  const resetForm = () => {
    setCatName('');
    setFields([{ label: '', type: 'text', options: '', required: false }]);
    setApprovalChain([{ level: 1, approverType: 'mentor', approverId: '', teamId: '' }]);
    setEditCategoryId(null);
  };

  const handleEditClick = (category) => {
    setCatName(category.name);
    
    const formattedFields = category.fields?.length > 0 ? category.fields.map(f => ({
      ...f,
      options: f.type === 'dropdown' && Array.isArray(f.options) ? f.options.join(', ') : f.options || ''
    })) : [{ label: '', type: 'text', options: '', required: false }];
    
    setFields(formattedFields);

    const formattedChain = category.approvalChain?.length > 0 ? category.approvalChain.map((ac, i) => ({
      level: ac.level || i + 1,
      approverType: ac.approverType,
      approverId: ac.approverId?._id || ac.approverId || '',
      teamId: ac.teamId || ''
    })) : [{ level: 1, approverType: 'mentor', approverId: '', teamId: '' }];

    setApprovalChain(formattedChain);
    setEditCategoryId(category._id);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const processedFields = fields.map(f => ({
        ...f,
        options: f.type === 'dropdown' ? f.options.split(',').map(s => s.trim()) : []
      }));

      // Validate chain
      for (const step of approvalChain) {
        if (step.approverType === 'staff' && !step.approverId) {
            return alert(`Level ${step.level} requires you to select a specific staff member.`);
        }
        if (step.approverType === 'team' && !step.teamId) {
            return alert(`Level ${step.level} requires you to select a target team.`);
        }
      }

      const payload = {
        name: catName,
        fields: processedFields,
        approvalChain: approvalChain.map(ac => ({
          level: ac.level,
          approverType: ac.approverType,
          approverId: ac.approverType === 'staff' ? ac.approverId : undefined,
          teamId: ac.approverType === 'team' ? ac.teamId : undefined
        }))
      };

      if (editCategoryId) {
        await api.put(`/categories/${editCategoryId}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${editCategoryId ? 'update' : 'create'} category`);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete');
    }
  };

  if (loading) return <div className="p-8">Loading configuration...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Request Categories</h1>
        <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition shadow-sm">
          <Plus size={18} className="mr-2" /> New Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map(cat => (
          <div key={cat._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition relative group">
            <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition">
              <button onClick={() => handleEditClick(cat)} className="text-gray-300 hover:text-blue-500 transition">
                <Edit size={18} />
              </button>
              <button onClick={() => handleDelete(cat._id)} className="text-gray-300 hover:text-red-500 transition">
                <Trash2 size={18} />
              </button>
            </div>
            <h3 className="text-base font-semibold text-gray-800 mb-2">{cat.name}</h3>
            
            <div className="flex-1 space-y-4 pt-4 border-t border-gray-100 mt-2">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-tight border-b pb-1 mb-2">Form Fields ({cat.fields?.length})</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {cat.fields?.map((f, i) => (
                    <span key={i} className="bg-gray-100 px-2 py-1 rounded text-gray-600 border border-gray-200">
                      {f.label} <span className="text-gray-400">({f.type})</span> {f.required && <span className="text-red-400">*</span>}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-tight border-b pb-1 mb-2">Approval Chain ({cat.approvalChain?.length} Levels)</p>
                <div className="text-xs space-y-2">
                  {cat.approvalChain?.map((ac, i) => (
                    <div key={i} className="flex flex-col bg-gray-50 p-2 border border-gray-200 rounded">
                      <div className="flex justify-between font-bold items-center">
                        <span className="text-gray-500 text-[10px] uppercase tracking-wider">Level {ac.level}</span>
                        <span className="text-blue-700 capitalize bg-blue-100 px-2 py-0.5 rounded">{ac.approverType}</span>
                      </div>
                      <div className="text-gray-700 mt-1 font-medium">
                        {ac.approverType === 'staff' && (
                          ac.approverId ? `Assigned: ${ac.approverId.name}` : 'Unknown Staff'
                        )}
                        {ac.approverType === 'team' && (
                          ac.teamId ? `Assigned: ${ac.teamId.name}` : 'Unknown Team'
                        )}
                        {['mentor', 'hod', 'principal', 'warden'].includes(ac.approverType) && (
                          <span className="italic text-gray-400 font-normal">Auto-resolved at runtime</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-y-auto pt-20 pb-10">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border border-gray-200 p-8 my-auto outline-none max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">{editCategoryId ? 'Edit Category' : 'Create New Category'}</h2>
              <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-gray-700 border-b pb-2 tracking-tight">1. Basic Details</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
                  <input type="text" required value={catName} onChange={e => setCatName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm font-normal" placeholder="e.g. Leave Form, Travel Grant" />
                </div>
              </div>

              <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <h3 className="text-base font-semibold text-gray-700 tracking-tight">2. Form Fields</h3>
                  <button type="button" onClick={handleAddField} className="text-sm text-blue-600 font-semibold hover:text-blue-800 flex items-center"><Plus size={16} className="mr-1"/> Add Field</button>
                </div>
                {fields.map((f, idx) => (
                  <div key={idx} className="flex flex-wrap items-end gap-3 bg-white p-3 rounded shadow-sm border border-gray-200">
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Label</label>
                      <input type="text" required value={f.label} onChange={e => handleFieldChange(idx, 'label', e.target.value)} className="w-full p-2 border border-gray-300 rounded text-sm outline-none" placeholder="e.g. Reason" />
                    </div>
                    <div className="w-32">
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Type</label>
                      <select value={f.type} onChange={e => handleFieldChange(idx, 'type', e.target.value)} className="w-full p-2 border border-gray-300 rounded text-sm outline-none bg-white">
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                        <option value="dropdown">Dropdown</option>
                        <option value="file">File Upload</option>
                      </select>
                    </div>
                    {f.type === 'dropdown' && (
                      <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Options (comma separated)</label>
                        <input type="text" required value={f.options} onChange={e => handleFieldChange(idx, 'options', e.target.value)} className="w-full p-2 border border-gray-300 rounded text-sm outline-none" placeholder="A, B, C" />
                      </div>
                    )}
                    <div className="flex items-center h-[38px] px-2 border border-transparent">
                      <input type="checkbox" checked={f.required} onChange={e => handleFieldChange(idx, 'required', e.target.checked)} className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                      <label className="ml-2 text-xs font-medium text-gray-700">Required</label>
                    </div>
                    <button type="button" onClick={() => handleRemoveField(idx)} className="h-[38px] w-[38px] flex items-center justify-center text-red-500 hover:bg-red-50 rounded"><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-base font-semibold text-gray-700 tracking-tight">3. Approval Chain</h3>
                  <button type="button" onClick={handleAddLevel} className="text-sm text-green-600 font-semibold hover:text-green-800 flex items-center"><Plus size={16} className="mr-1"/> Add Level</button>
                </div>
                <div className="space-y-3">
                  {approvalChain.map((ac, idx) => (
                    <div key={idx} className="flex flex-col md:flex-row items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="w-24 font-bold text-gray-600 bg-gray-200 py-2 px-3 rounded text-center text-sm shadow-inner">
                        Level {ac.level}
                      </div>

                      <div className="w-full md:w-1/3">
                        <select
                          value={ac.approverType}
                          onChange={e => handleChainChange(idx, 'approverType', e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded text-sm outline-none bg-white focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="mentor">Assigned Mentor</option>
                          <option value="staff">Specific Staff</option>
                          <option value="team">Team (Any Member)</option>
                          <option value="hod">HOD (Department)</option>
                          <option value="principal">Principal</option>
                          <option value="warden">Warden</option>
                        </select>
                      </div>

                      <div className="w-full md:flex-1 h-10 flex items-center">
                        {ac.approverType === 'staff' && (
                          <select
                            required
                            value={ac.approverId}
                            onChange={e => handleChainChange(idx, 'approverId', e.target.value)}
                            className="w-full p-2 border border-blue-300 rounded text-sm outline-none bg-blue-50 focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="" disabled>-- Select Staff --</option>
                            {staffList.map(staff => (
                              <option key={staff._id} value={staff._id}>{staff.name} ({staff.email})</option>
                            ))}
                          </select>
                        )}

                        {ac.approverType === 'team' && (
                          <select
                            required
                            value={ac.teamId}
                            onChange={e => handleChainChange(idx, 'teamId', e.target.value)}
                            className="w-full p-2 border border-purple-300 rounded text-sm outline-none bg-purple-50 focus:ring-2 focus:ring-purple-500"
                          >
                            <option value="" disabled>-- Select Team --</option>
                            {teams.map(team => (
                              <option key={team._id} value={team._id}>{team.name}</option>
                            ))}
                          </select>
                        )}

                        {['mentor', 'hod', 'principal', 'warden'].includes(ac.approverType) && (
                          <span className="text-sm text-gray-500 italic bg-white px-3 py-2 rounded border border-dashed border-gray-300 w-full text-center">
                            Resolved automatically upon submission
                          </span>
                        )}
                      </div>

                      {/* We keep at least one level, but can delete others */}
                      {approvalChain.length > 1 && (
                        <button type="button" onClick={() => handleRemoveLevel(idx)} className="text-red-500 hover:bg-red-50 p-2 rounded ml-auto">
                          <Trash2 size={20} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t flex justify-end gap-3">
                <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="px-6 py-2.5 rounded-lg text-gray-600 text-sm font-medium hover:bg-gray-100 transition">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-lg text-white bg-blue-600 text-sm font-semibold hover:bg-blue-700 transition shadow-sm">{editCategoryId ? 'Update Category' : 'Save Category'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
