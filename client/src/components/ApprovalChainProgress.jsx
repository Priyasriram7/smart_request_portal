import React from 'react';
import { CheckCircle, XCircle, Clock, Check, X, MoveRight } from 'lucide-react';
import { formatDate } from '../utils/formatDate';

const ApprovalChainProgress = ({ chainData, currentLevel }) => {
  if (!chainData || chainData.length === 0) return null;

  return (
    <div className="w-full py-6">
      <h3 className="text-base font-semibold text-gray-800 mb-6 flex items-center">
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-xs font-semibold mr-3 tracking-tight">Progress Tracking</span>
        Approval Chain
      </h3>
      
      <div className="relative border-l-2 border-gray-200 ml-4 space-y-8">
        {chainData.map((step, index) => {
          let icon, stepClass, statusText;

          if (step.status === 'approved') {
            icon = <CheckCircle size={24} className="text-green-500 bg-white" />;
            stepClass = 'border-green-200 bg-green-50/50';
            statusText = 'Approved';
          } else if (step.status === 'rejected') {
            icon = <XCircle size={24} className="text-red-500 bg-white" />;
            stepClass = 'border-red-200 bg-red-50/50';
            statusText = 'Rejected';
          } else if (step.level === currentLevel) {
            icon = <Clock size={24} className="text-yellow-500 bg-white" />;
            stepClass = 'border-yellow-200 bg-yellow-50/50 border-dashed';
            statusText = 'Pending Approval';
          } else {
            icon = <div className="w-6 h-6 rounded-full border-2 border-gray-300 bg-white"></div>;
            stepClass = 'border-gray-100 bg-white opacity-50';
            statusText = 'Waiting';
          }

          return (
            <div key={index} className="relative pl-8">
              <div className="absolute -left-[14px] top-4 rounded-full bg-white">
                {icon}
              </div>
              
              <div className={`p-4 rounded-xl border ${stepClass} transition-all duration-300 hover:shadow-md`}>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-gray-700 uppercase tracking-tighter">Level {step.level}</span>
                      <MoveRight size={14} className="text-gray-400" />
                      <span className={`text-sm font-medium ${
                        step.status === 'approved' ? 'text-green-600' : 
                        step.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'
                      }`}>
                        {statusText}
                      </span>
                    </div>
                    {step.approverId && (
                      <div className="text-sm mt-1 flex flex-col">
                        <div>
                          <span className="font-medium text-gray-600 mr-1">Approver:</span> 
                          <span className="font-semibold text-sm text-gray-800">{step.approverId.name}</span>
                        </div>
                        {step.approverId.designations && (
                          <span className="block text-xs font-light text-gray-400 mt-0.5">
                            ({step.approverId.designations.join(', ')})
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {step.timestamp && (
                    <span className="text-xs font-normal text-gray-400 bg-white px-2 py-1 rounded shadow-sm border border-gray-100">
                      {formatDate(step.timestamp)}
                    </span>
                  )}
                </div>
                
                {step.remarks && (
                  <div className="mt-3 p-3 bg-white bg-opacity-60 rounded-lg text-sm text-gray-700 italic border-l-4 border-gray-300">
                    "{step.remarks}"
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ApprovalChainProgress;
