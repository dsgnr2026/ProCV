import React, { useState, useRef, useEffect } from 'react';

interface ToolbarProps {
  onCommand: (command: string, value?: string) => void;
  onToggleColumns: () => void;
  onExportPDF: () => void;
  onHelpOpen: () => void;
  onUndo: () => void;
  canUndo: boolean;
  columnLayout: string;
  onColumnChange: (cols: string) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ 
  onCommand, 
  onToggleColumns, 
  onExportPDF, 
  onHelpOpen,
  onUndo,
  canUndo,
  columnLayout,
  onColumnChange
}) => {
  const [isColumnsOpen, setIsColumnsOpen] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);
  
  const columnsDropdownRef = useRef<HTMLDivElement>(null);

  const tools = [
    { icon: 'B', command: 'bold', label: 'Bold (Ctrl+B)' },
    { icon: 'I', command: 'italic', label: 'Italic (Ctrl+I)' },
    { icon: 'U', command: 'underline', label: 'Underline (Ctrl+U)' },
  ];

  const fonts = ['Arial', 'Times New Roman', 'Calibri', 'Inter'];
  const sizes = ['8', '9', '10', '11', '12', '14', '16', '18', '24', '36', '48', '72'];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (columnsDropdownRef.current && !columnsDropdownRef.current.contains(target)) {
        setIsColumnsOpen(false);
      }
    };
    
    const checkSelection = () => {
      const sel = window.getSelection();
      setHasSelection(!!sel && !sel.isCollapsed && sel.toString().trim().length > 0);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('selectionchange', checkSelection);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('selectionchange', checkSelection);
    };
  }, []);

  return (
    <div className="sticky top-0 z-50 bg-[#1e1e1e]/80 backdrop-blur-xl border-b border-gray-800 px-4 py-3 flex items-center justify-between no-print transition-colors">
      <div className="flex items-center space-x-1 sm:space-x-2">
        <div className="flex border-r border-gray-700 pr-2 mr-2">
          {tools.map(tool => (
            <button
              key={tool.command}
              onClick={() => onCommand(tool.command)}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-800 font-bold transition-colors text-sm text-white"
              title={tool.label}
            >
              {tool.icon}
            </button>
          ))}
        </div>

        <select
          onChange={(e) => onCommand('fontName', e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-xs font-medium focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer text-gray-300"
        >
          {fonts.map(f => <option key={f} value={f}>{f}</option>)}
        </select>

        <select
          onChange={(e) => onCommand('fontSize', e.target.value)}
          defaultValue="3"
          className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-xs font-medium focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer text-gray-300"
        >
          {sizes.map((s, i) => <option key={s} value={i + 1}>{s}pt</option>)}
        </select>

        <div className="flex border-l border-gray-700 pl-2 ml-2 space-x-1 items-center">
          <button onClick={() => onCommand('justifyLeft')} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-800" title="Align Left"><img src="https://api.iconify.design/material-symbols:format-align-left.svg" className="w-5 h-5 force-white-icon" alt="left" /></button>
          <button onClick={() => onCommand('justifyCenter')} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-800" title="Align Center"><img src="https://api.iconify.design/material-symbols:format-align-center.svg" className="w-5 h-5 force-white-icon" alt="center" /></button>
          <button onClick={() => onCommand('justifyFull')} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-800" title="Justify"><img src="https://api.iconify.design/material-symbols:format-align-justify.svg" className="w-5 h-5 force-white-icon" alt="justify" /></button>
          
          <button 
            onClick={() => hasSelection && onCommand('justifyRight')} 
            disabled={!hasSelection}
            className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${hasSelection ? 'hover:bg-gray-800 cursor-pointer' : 'opacity-30 cursor-not-allowed'}`} 
            title={hasSelection ? "Right Align (selected text)" : "Select text to right align"}
          >
            <img src="https://api.iconify.design/material-symbols:format-align-right.svg" className="w-5 h-5 force-white-icon" alt="right" />
          </button>

          <button onClick={() => onCommand('insertUnorderedList')} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-800" title="Bullet List"><img src="https://api.iconify.design/material-symbols:format-list-bulleted.svg" className="w-5 h-5 force-white-icon" alt="list" /></button>
          
          <button 
            onClick={onToggleColumns} 
            className="flex items-center space-x-1 px-2 h-9 rounded-lg hover:bg-gray-800 transition-colors"
            title="Toggle Inline Column Layout"
          >
            <img src="https://api.iconify.design/material-symbols:view-column-outline.svg" className="w-5 h-5 force-white-icon" alt="columns" />
            <span className="text-xs font-semibold hidden sm:inline text-gray-300">Inline</span>
          </button>

          <div className="relative" ref={columnsDropdownRef}>
            <button
              onClick={() => setIsColumnsOpen(!isColumnsOpen)}
              className="px-2 h-9 flex items-center space-x-1.5 rounded-lg hover:bg-gray-800 transition-all text-gray-300 group"
              title="Choose Column Layout for Selected Text"
            >
              <img src="https://api.iconify.design/material-symbols:view-column.svg" className="w-5 h-5 force-white-icon" alt="cols" />
              <span className="text-xs font-semibold hidden sm:inline">Columns</span>
              <svg className={`w-3 h-3 transition-transform ${isColumnsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {isColumnsOpen && (
              <div className="absolute left-0 mt-2 w-36 bg-[#1e1e1e] border border-gray-800 rounded-xl shadow-2xl overflow-hidden animate-fade-in-up z-[100]">
                {['1', '2', '3'].map((cols) => (
                  <button
                    key={cols}
                    onClick={() => { onColumnChange(cols); setIsColumnsOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-colors ${columnLayout === cols ? 'text-blue-400 bg-blue-900/10' : 'text-gray-300 hover:bg-gray-800'}`}
                  >
                    {cols} Column{cols !== '1' ? 's' : ''}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-3 ml-4">
        <button 
          onClick={onUndo}
          disabled={!canUndo}
          className={`w-10 h-9 flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 transition-all text-white group ${canUndo ? 'hover:bg-gray-700 cursor-pointer' : 'opacity-30 cursor-not-allowed'}`}
          title="Undo (Ctrl+Z)"
        >
          <img src="https://api.iconify.design/material-symbols:undo.svg" className="w-5 h-5 force-white-icon" alt="undo" />
        </button>

        <button 
          onClick={onHelpOpen}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-lg hover:bg-gray-800 transition-all text-gray-400 hover:text-white group"
        >
          <span className="w-4 h-4 flex items-center justify-center rounded-full border border-current text-[10px] font-bold">?</span>
          <span className="text-xs font-semibold hidden sm:inline">Help</span>
        </button>

        <div className="flex items-center space-x-2">
          {/* Direct PDF Export Button */}
          <button
            onClick={onExportPDF}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-500 transition-all shadow-sm flex items-center space-x-2"
          >
            <img src="https://api.iconify.design/material-symbols:picture-as-pdf-outline.svg" className="w-4 h-4 force-white-icon" alt="pdf" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.15s ease-out forwards;
        }
      `}</style>
    </div>
  );
};