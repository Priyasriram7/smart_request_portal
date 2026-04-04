import React, { useState } from 'react';

const DynamicForm = ({ fields, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({});

  if (!fields || fields.length === 0) return <p className="text-gray-500 italic p-4 bg-gray-50 rounded-lg border border-gray-100">No form fields defined for this category.</p>;

  const handleChange = (e, field) => {
    let value = e.target.value;
    
    // Convert string to file object logic if needed for real app (for Multer)
    if (field.type === 'file') {
      value = e.target.files[0];
    }
    
    setFormData(prev => ({
      ...prev,
      [field.label]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {fields.map((field, idx) => (
        <div key={idx} className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1 flex items-center">
            {field.label}
            {field.required && <span className="text-red-500 ml-1 font-bold">*</span>}
          </label>
          
          {field.type === 'text' && (
            <input
              type="text"
              required={field.required}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-normal"
              onChange={(e) => handleChange(e, field)}
            />
          )}

          {field.type === 'number' && (
            <input
              type="number"
              required={field.required}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-normal"
              onChange={(e) => handleChange(e, field)}
            />
          )}

          {field.type === 'date' && (
            <input
              type="date"
              required={field.required}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-normal"
              onChange={(e) => handleChange(e, field)}
            />
          )}

          {field.type === 'dropdown' && (
            <select
              required={field.required}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white text-sm font-normal"
              onChange={(e) => handleChange(e, field)}
              defaultValue=""
            >
              <option value="" disabled>Select {field.label}</option>
              {field.options && field.options.map((opt, i) => (
                <option key={i} value={opt}>{opt}</option>
              ))}
            </select>
          )}

          {field.type === 'file' && (
            <input
              type="file"
              required={field.required}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 text-sm font-normal"
              onChange={(e) => handleChange(e, field)}
            />
          )}
        </div>
      ))}

      <div className="pt-4 border-t border-gray-100 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className={`px-6 py-2.5 rounded-lg text-white font-semibold text-sm transition-all shadow-sm ${
            isLoading 
              ? 'bg-blue-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md active:transform active:scale-95'
          }`}
        >
          {isLoading ? 'Submitting...' : 'Submit Request'}
        </button>
      </div>
    </form>
  );
};

export default DynamicForm;
