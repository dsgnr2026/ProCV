import React, { useRef, useState } from 'react';
import { CVData, Experience, Education } from '../types';
import { Input, TextArea } from './Input';
import { Section } from './Section';
import { extractCVData } from '../geminiService';

interface HomeProps {
  data: CVData;
  setData: React.Dispatch<React.SetStateAction<CVData>>;
  onGenerate: () => void;
}

export const Home: React.FC<HomeProps> = ({ data, setData, onGenerate }) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Standard Shortcuts Interception for Input Textarea/Fields
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlKey = isMac ? e.metaKey : e.ctrlKey;

    if (ctrlKey) {
      if (['z', 'y', 'a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) {
        return; // Allow native browser behavior
      }
    }

    if (e.key === 'Enter') {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        const form = formRef.current;
        if (!form) return;

        const inputs = Array.from(form.querySelectorAll('input, textarea')) as (HTMLInputElement | HTMLTextAreaElement)[];
        const index = inputs.indexOf(target);
        
        if (index > -1 && index < inputs.length - 1) {
          e.preventDefault();
          const nextInput = inputs[index + 1];
          nextInput.focus();
          nextInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Math.random().toString(36).substr(2, 9),
      companyName: '',
      jobTitle: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    setData(prev => ({ ...prev, experiences: [...prev.experiences, newExp] }));
  };

  const removeExperience = (id: string) => {
    setData(prev => ({ ...prev, experiences: prev.experiences.filter(e => e.id !== id) }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    setData(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: Math.random().toString(36).substr(2, 9),
      schoolName: '',
      degree: '',
      startDate: '',
      endDate: ''
    };
    setData(prev => ({ ...prev, education: [...prev.education, newEdu] }));
  };

  const removeEducation = (id: string) => {
    setData(prev => ({ ...prev, education: prev.education.filter(e => e.id !== id) }));
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      try {
        const extracted = await extractCVData(base64, file.type);
        
        setData(prev => ({
          ...prev,
          firstName: extracted.firstName || prev.firstName,
          lastName: extracted.lastName || prev.lastName,
          jobTitle: extracted.jobTitle || prev.jobTitle,
          phone: extracted.phone || prev.phone,
          email: extracted.email || prev.email,
          cityCountry: extracted.cityCountry || prev.cityCountry,
          skills: extracted.skills || prev.skills,
          keywords: extracted.keywords || prev.keywords,
          experiences: extracted.experiences?.map((exp: any) => ({
            ...exp,
            id: Math.random().toString(36).substr(2, 9)
          })) || prev.experiences,
          education: extracted.education?.map((edu: any) => ({
            ...edu,
            id: Math.random().toString(36).substr(2, 9)
          })) || prev.education,
        }));
        
        setImportStatus("Your existing CV has been imported. Review and edit fields as needed.");
      } catch (err) {
        setImportStatus("Failed to parse the document. You can still enter details manually.");
      } finally {
        setIsParsing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 space-y-12 transition-colors duration-300">
      <header className="text-center space-y-4">
        <h1 className="text-5xl font-bold tracking-tight text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
          ProCV AI
        </h1>
        <p className="text-gray-500 max-w-lg mx-auto leading-relaxed">
          Create a professional, ATS-friendly CV in seconds. Inspired by simplicity, driven by intelligence.
        </p>
      </header>

      {/* Upload Section */}
      <div className="bg-[#1e1e1e] border border-gray-800 rounded-2xl shadow-sm overflow-hidden p-6 text-center space-y-4 transition-colors">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-100 uppercase tracking-wider">Or import your existing CV</h3>
          <p className="text-xs text-gray-500">PDF, DOCX, or TXT</p>
        </div>
        
        <div className="relative group">
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="border-2 border-dashed border-gray-700 rounded-xl py-8 px-4 group-hover:border-blue-500 group-hover:bg-blue-900/10 transition-all">
            {isParsing ? (
              <div className="flex flex-col items-center space-y-3">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm font-medium text-gray-400">Analyzing your CV...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-2">
                <svg className="w-8 h-8 text-gray-600 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <span className="text-sm font-medium text-gray-400">Upload CV file</span>
              </div>
            )}
          </div>
        </div>

        {importStatus && (
          <div className={`text-xs font-medium px-4 py-2 rounded-lg ${importStatus.includes('imported') ? 'bg-green-900/10 text-green-600' : 'bg-red-900/10 text-red-600'} animate-fade-in`}>
            {importStatus}
          </div>
        )}
      </div>

      <form ref={formRef} onKeyDown={handleKeyDown} className="space-y-6">
        <Section title="Personal Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="First Name" name="firstName" value={data.firstName} onChange={handleInputChange} required />
            <Input label="Last Name" name="lastName" value={data.lastName} onChange={handleInputChange} required />
          </div>
          <Input label="Desired Job Title" name="jobTitle" value={data.jobTitle} onChange={handleInputChange} required />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Email Address" name="email" type="email" value={data.email} onChange={handleInputChange} required />
            <Input label="Phone Number" name="phone" value={data.phone} onChange={handleInputChange} required />
          </div>
          <Input label="City, Country" name="cityCountry" value={data.cityCountry} onChange={handleInputChange} required />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Date of Birth (Optional)" name="dob" type="date" value={data.dob} onChange={handleInputChange} />
            <Input label="Address (Optional)" name="address" value={data.address} onChange={handleInputChange} />
          </div>
        </Section>

        <Section title="Professional Experience">
          <div className="space-y-8">
            {data.experiences.map((exp) => (
              <div key={exp.id} className="relative p-6 bg-gray-800/50 rounded-xl border border-gray-800">
                <button
                  type="button"
                  onClick={() => removeExperience(exp.id)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <Input
                    label="Company Name"
                    value={exp.companyName}
                    onChange={(e) => updateExperience(exp.id, 'companyName', e.target.value)}
                  />
                  <Input
                    label="Job Title"
                    value={exp.jobTitle}
                    onChange={(e) => updateExperience(exp.id, 'jobTitle', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <Input
                    label="Start (Month/Year)"
                    value={exp.startDate}
                    onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                  />
                  <Input
                    label="End (Month/Year or Present)"
                    value={exp.endDate}
                    onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                  />
                </div>
                <TextArea
                  label="Responsibilities (One-line description)"
                  placeholder="e.g. Handled customer inquiries and managed inventory"
                  value={exp.description}
                  onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={addExperience}
              className="w-full py-4 border-2 border-dashed border-gray-700 rounded-xl text-gray-400 hover:text-blue-500 hover:border-blue-500 transition-all font-medium text-sm flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Professional Experience</span>
            </button>
          </div>
        </Section>

        <Section title="Education">
          <div className="space-y-8">
            {data.education.map((edu) => (
              <div key={edu.id} className="relative p-6 bg-gray-800/50 rounded-xl border border-gray-800">
                <button
                  type="button"
                  onClick={() => removeEducation(edu.id)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <Input
                    label="Institution Name"
                    value={edu.schoolName}
                    onChange={(e) => updateEducation(edu.id, 'schoolName', e.target.value)}
                  />
                  <Input
                    label="Qualification/Degree"
                    value={edu.degree}
                    onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Start Date (Optional)"
                    value={edu.startDate}
                    onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                  />
                  <Input
                    label="End Date (Optional)"
                    value={edu.endDate}
                    onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addEducation}
              className="w-full py-4 border-2 border-dashed border-gray-700 rounded-xl text-gray-400 hover:text-blue-500 hover:border-blue-500 transition-all font-medium text-sm flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Education</span>
            </button>
          </div>
        </Section>

        <Section title="Optional Sections" isOpenInitial={false}>
          <TextArea
            label="Skills (Comma-separated)"
            placeholder="e.g. Customer Service, MS Office, JavaScript"
            name="skills"
            value={data.skills}
            onChange={handleInputChange}
          />
          <TextArea
            label="Keywords (for ATS Optimization)"
            placeholder="e.g. CRM, Salesforce, Project Management"
            name="keywords"
            value={data.keywords}
            onChange={handleInputChange}
          />
          <TextArea
            label="Additional Notes"
            name="additionalNotes"
            value={data.additionalNotes}
            onChange={handleInputChange}
          />
        </Section>

        <div className="pt-8">
          <button
            type="button"
            onClick={onGenerate}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-semibold shadow-xl hover:bg-blue-500 hover:-translate-y-0.5 transition-all active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!data.firstName || !data.lastName || !data.jobTitle || !data.email || isParsing}
          >
            Generate CV
          </button>
        </div>
      </form>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};