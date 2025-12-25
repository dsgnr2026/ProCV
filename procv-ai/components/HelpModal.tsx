import React from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  return (
    <div className={`modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 ${isOpen ? 'show' : ''}`} onClick={onClose}>
      <div 
        className="modal-content bg-white dark:bg-[#1e1e1e] w-full max-w-2xl max-h-[85vh] rounded-[28px] shadow-2xl overflow-hidden flex flex-col relative transition-colors"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-900 dark:hover:text-white z-10"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex-1 overflow-y-auto p-8 sm:p-12 space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Welcome to ProCV AI</h2>
            <p className="text-gray-500 dark:text-gray-400">Follow these steps to create your professional, ATS-ready CV effortlessly.</p>
          </div>

          <div className="space-y-6">
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Step 1: Entering Your Information</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Fill in your personal details, work history, and education. Use the <strong>+</strong> button to add multiple entries.
              </p>
              <div className="bg-blue-50/50 dark:bg-blue-900/20 p-4 rounded-xl text-sm text-blue-700 dark:text-blue-400 font-medium">
                Tip: Press <strong>Enter</strong> while typing to jump to the next field instantly for a faster flow.
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Option: Upload Existing CV</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Have an old CV? Use the <strong>"Upload existing CV"</strong> feature. ProCV AI will automatically analyze your file (PDF, DOCX, TXT) and fill the fields for you. Always review the data after importing to ensure perfect accuracy.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Step 2: Generating Your CV</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Click <strong>"Generate CV"</strong> once ready. Our AI will craft a polished profile, optimize your job bullets with strong action verbs, and structure everything for professional impact.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Step 3: Editing Your CV</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                The document editor works just like Microsoft Word. You can edit text, change formatting, and manage lists freely. 
              </p>
              <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc pl-5 space-y-1">
                <li><strong>Bullets:</strong> Use <strong>Backspace</strong> to instantly remove empty bullet lines.</li>
                <li><strong>Pages:</strong> If your content grows, the app will <strong>automatically add a new A4 page</strong> with proper margins.</li>
                <li><strong>Formatting:</strong> Use the toolbar to apply bold, italics, or create 2-column sections.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Step 4: Exporting</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                When satisfied, click <strong>"Export"</strong> to choose your preferred format. We handle the naming automatically so your file looks professional to recruiters.
              </p>
            </section>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">That's it! Your CV is ready to use.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};