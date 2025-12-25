import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input: React.FC<InputProps> = ({ label, ...props }) => {
  return (
    <div className="flex flex-col space-y-1.5 w-full">
      <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
        {label}
      </label>
      <input
        {...props}
        className="w-full px-4 py-2.5 bg-white dark:bg-[#2a2a2a] border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-[0_0_0_1px_rgba(59,130,246,0.5)] transition-all duration-200 text-sm text-gray-800 dark:text-gray-200 placeholder:text-gray-400"
      />
    </div>
  );
};

export const TextArea: React.FC<InputProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ label, ...props }) => {
  return (
    <div className="flex flex-col space-y-1.5 w-full">
      <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
        {label}
      </label>
      <textarea
        {...props}
        className="w-full px-4 py-2.5 bg-white dark:bg-[#2a2a2a] border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-[0_0_0_1px_rgba(59,130,246,0.5)] transition-all duration-200 text-sm text-gray-800 dark:text-gray-200 placeholder:text-gray-400 resize-none min-h-[100px]"
      />
    </div>
  );
};