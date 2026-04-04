import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axiosInstance';
import DynamicForm from '../../components/DynamicForm';
import { ArrowLeft, FileSignature } from 'lucide-react';

const NewRequest = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategoryInfo = async () => {
      try {
        const res = await api.get('/student/categories');
        const cat = res.data.find(c => c._id === categoryId);
        setCategory(cat);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryInfo();
  }, [categoryId]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      await api.post('/student/requests', { categoryId, formData });
      navigate('/student/requests');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit request');
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8">Loading form...</div>;
  if (!category) return <div className="p-8 text-red-500">Form category not found.</div>;

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <button onClick={() => navigate('/student/dashboard')} className="flex items-center text-blue-600 hover:text-blue-800 font-medium mb-6 transition-colors">
        <ArrowLeft size={18} className="mr-2" /> Back to Categories
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-8 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white flex items-center">
          <div className="w-14 h-14 bg-white shadow-sm border border-blue-100 rounded-xl flex items-center justify-center mr-6 text-blue-600">
            <FileSignature size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{category.name} Submission</h1>
            <p className="text-gray-500 mt-1">Please fill in all the required fields carefully.</p>
          </div>
        </div>
        <div className="p-8 md:p-12">
          <DynamicForm fields={category.fields} onSubmit={handleSubmit} isLoading={submitting} />
        </div>
      </div>
    </div>
  );
};

export default NewRequest;
