import React from 'react';

const StatusTabs = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="flex border-b border-gray-200 mb-6 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={`
              flex items-center px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors
              ${isActive
                ? 'border-blue-600 text-blue-600 font-semibold'
                : 'border-transparent text-gray-500 font-medium hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            {tab.label}
            {tab.count !== undefined && tab.count !== null && (
              <span
                className={`ml-2 py-0.5 px-2 rounded-full text-xs font-semibold box-content ${
                  isActive ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default StatusTabs;
