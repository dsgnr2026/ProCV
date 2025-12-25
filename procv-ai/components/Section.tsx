
import React, { useState } from 'react';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  isOpenInitial?: boolean;
}

export const Section: React.FC<SectionProps> = ({ title, children, isOpenInitial = true }) => {
  const [isOpen, setIsOpen] = useState(isOpenInitial);

  return (
    <div className="bg-white dark:bg-[#1e1e1e] border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden mb-4 transition-colors">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <div className="px-6 pb-6 pt-2 space-y-6">{children}</div>}
    </div>
  );
};
