import React, { useState, useEffect } from 'react';
import { CVData, AppStep } from './types';
import { Home } from './components/Home';
import { Editor } from './components/Editor';
import { HelpModal } from './components/HelpModal';
import { generateCVContent } from './geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.HOME);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const [data, setData] = useState<CVData>({
    firstName: '',
    lastName: '',
    jobTitle: '',
    phone: '',
    email: '',
    cityCountry: '',
    experiences: [],
    education: [],
    skills: '',
  });

  useEffect(() => {
    // Explicitly set dark mode on mount
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  const handleGenerate = async () => {
    setStep(AppStep.GENERATING);
    try {
      const enhancedData = await generateCVContent(data);
      setData(enhancedData);
      setStep(AppStep.EDITOR);
    } catch (error) {
      console.error("Generation failed", error);
      setStep(AppStep.HOME);
      alert("Failed to generate CV. Please try again.");
    }
  };

  return (
    <div className="min-h-screen relative bg-[#121212] text-[#e0e0e0]">
      {/* Global Help Button - Only visible when not in Editor */}
      {step !== AppStep.EDITOR && (
        <div className="fixed top-4 right-4 z-[60] flex items-center space-x-2 no-print">
          <button 
            onClick={() => setIsHelpOpen(true)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-800 backdrop-blur transition-all group"
          >
            <span className="w-5 h-5 flex items-center justify-center rounded-full border border-gray-400 text-gray-400 group-hover:border-white group-hover:text-white text-xs font-bold transition-colors">?</span>
            <span className="text-xs font-semibold text-gray-400 group-hover:text-white transition-colors">Help</span>
          </button>
        </div>
      )}

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {step === AppStep.HOME && (
        <Home data={data} setData={setData} onGenerate={handleGenerate} />
      )}

      {step === AppStep.GENERATING && (
        <div className="flex flex-col items-center justify-center min-h-screen space-y-8 bg-[#121212]">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-gray-800 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold text-gray-100">Crafting Your Professional Narrative</h2>
            <p className="text-gray-500 font-medium">ProCV AI is optimizing your content for ATS compatibility...</p>
          </div>
          <div className="max-w-xs w-full bg-gray-800 rounded-full h-1 overflow-hidden">
            <div className="bg-blue-500 h-full animate-loading-bar"></div>
          </div>
          <style>{`
            @keyframes loading-bar {
              0% { width: 0%; }
              50% { width: 70%; }
              100% { width: 100%; }
            }
            .animate-loading-bar {
              animation: loading-bar 3s ease-in-out infinite;
            }
          `}</style>
        </div>
      )}

      {step === AppStep.EDITOR && (
        <Editor data={data} onOpenHelp={() => setIsHelpOpen(true)} />
      )}
    </div>
  );
};

export default App;