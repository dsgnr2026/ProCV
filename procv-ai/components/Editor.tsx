import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CVData } from '../types';
import { Toolbar } from './Toolbar';

// Define globally available libraries
declare var html2pdf: any;

interface EditorProps {
  data: CVData;
}

interface Snapshot {
  html: string;
  columnLayout: string;
}

export const Editor: React.FC<EditorProps & { onOpenHelp: () => void }> = ({ data, onOpenHelp }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: '', show: false });
  const [pageCount, setPageCount] = useState(3);
  const [isExporting, setIsExporting] = useState(false);
  const [columnLayout, setColumnLayout] = useState('1');

  // Manual History Management
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const typingTimer = useRef<any>(null);
  const isInternalChange = useRef(false);

  const showToast = (message: string) => {
    setToast({ message, show: true });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 5000);
  };

  const formatInitialContent = useCallback(() => {
    const clean = (val: string | undefined | null) => {
      if (!val) return '';
      const v = val.trim();
      if (v.toLowerCase() === 'null' || v.toLowerCase() === 'n/a') return '';
      return v;
    };

    const firstName = clean(data.firstName);
    const lastName = clean(data.lastName);
    const jobTitle = clean(data.jobTitle);
    const cityCountry = clean(data.cityCountry);
    const phone = clean(data.phone);
    const email = clean(data.email);
    const profile = clean(data.profile);
    const fullName = `${firstName} ${lastName}`.trim().toUpperCase();
    
    let html = `<div class="cv-document-wrapper">`;
    html += `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; text-align: left;">
          <div>
            ${fullName ? `<h1 style="font-size: 24pt; margin: 0; font-weight: bold; letter-spacing: -0.02em;">${fullName}</h1>` : ''}
            ${jobTitle ? `<p style="font-size: 13pt; margin: 5px 0 0 0; color: #1d1d1f; opacity: 0.8;">— ${jobTitle}</p>` : ''}
          </div>
          <div style="text-align: right; font-size: 10pt; color: #1d1d1f; line-height: 1.5; opacity: 0.9;">
            ${cityCountry ? `<p style="margin: 0;">${cityCountry}</p>` : ''}
            ${phone ? `<p style="margin: 0;">${phone}</p>` : ''}
            ${email ? `<p style="margin: 0;">${email}</p>` : ''}
          </div>
        </div>
    `;
        
    if (profile) {
      html += `<p style="font-size: 10.5pt; margin-bottom: 35px; text-align: justify; line-height: 1.5;">${profile}</p>`;
    }

    const validExperiences = data.experiences.filter(exp => clean(exp.companyName) || clean(exp.jobTitle) || clean(exp.description));
    if (validExperiences.length > 0) {
      html += `
        <h2 style="font-size: 11.5pt; font-weight: bold; margin-top: 35px; margin-bottom: 8px; letter-spacing: 0.05em; text-align: left;">PROFESSIONAL EXPERIENCE</h2>
        <div style="border-bottom: 1px solid #e5e5e5; margin-bottom: 20px;"></div>
      `;
      validExperiences.forEach(exp => {
        const cName = clean(exp.companyName);
        const jTitle = clean(exp.jobTitle);
        const sDate = clean(exp.startDate);
        const eDate = clean(exp.endDate);
        const bullets = exp.bullets?.filter(b => clean(b)) || [];
        html += `
          <div style="margin-bottom: 24px;">
            ${cName ? `<p style="font-size: 11pt; font-weight: bold; margin: 0; text-align: left;">${cName}</p>` : ''}
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-top: 2px; margin-bottom: 6px; text-align: left;">
              ${(jTitle || sDate || eDate) ? `<p style="font-size: 10pt; margin: 0; font-style: italic;">${jTitle}${jTitle && (sDate || eDate) ? ' | ' : ''}${sDate}${sDate && eDate ? ' – ' : ''}${eDate}</p>` : ''}
            </div>
            ${bullets.length > 0 ? `
            <ul style="margin: 0; text-align: justify;">
              ${bullets.map(b => `<li style="font-size: 10pt; line-height: 1.5;">${clean(b).replace('●', '').trim()}</li>`).join('')}
            </ul>` : ''}
          </div>
        `;
      });
    }

    const allSkills = [...(data.generatedSkills || []), ...(data.skills ? data.skills.split(',').map(s => s.trim()) : [])].filter(s => clean(s));
    if (allSkills.length > 0) {
      html += `
        <h2 style="font-size: 11.5pt; font-weight: bold; margin-top: 40px; margin-bottom: 8px; letter-spacing: 0.05em; text-align: left;">SKILLS</h2>
        <div style="border-bottom: 1px solid #e5e5e5; margin-bottom: 20px;"></div>
        <div class="cv-columns" style="column-count: 2;">
          <ul style="margin: 0; text-align: justify;">
            ${allSkills.map(s => `<li style="font-size: 10pt; line-height: 1.5;">${s}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    const validEducation = data.education.filter(edu => clean(edu.schoolName) || clean(edu.degree));
    if (validEducation.length > 0) {
      html += `
        <h2 style="font-size: 11.5pt; font-weight: bold; margin-top: 40px; margin-bottom: 8px; letter-spacing: 0.05em; text-align: left;">EDUCATION</h2>
        <div style="border-bottom: 1px solid #e5e5e5; margin-bottom: 20px;"></div>
      `;
      validEducation.forEach(edu => {
        const sName = clean(edu.schoolName);
        const deg = clean(edu.degree);
        const sDate = clean(edu.startDate);
        const eDate = clean(edu.endDate);
        html += `
          <div style="margin-bottom: 20px; text-align: left;">
            ${sName ? `<p style="font-size: 11pt; font-weight: bold; margin: 0;">${sName}</p>` : ''}
            <ul style="margin: 4px 0 0 0;">
              ${(deg || sDate || eDate) ? `<li style="font-size: 10pt;">${deg}${deg && (sDate || eDate) ? ' | ' : ''}${sDate}${sDate && eDate ? ' – ' : ''}${eDate}</li>` : ''}
            </ul>
          </div>
        `;
      });
    }

    html += `
        <h2 style="font-size: 11.5pt; font-weight: bold; margin-top: 40px; margin-bottom: 8px; letter-spacing: 0.05em; text-align: left;">REFERENCES</h2>
        <div style="border-bottom: 1px solid #e5e5e5; margin-bottom: 20px;"></div>
        <ul style="margin: 0; text-align: left;">
          <li style="font-size: 10pt;">Available upon request</li>
        </ul>
      </div>
    `;
    return html;
  }, [data]);

  const updatePagination = () => {
    if (!editorRef.current) return;
    const editor = editorRef.current;
    const pageHeightPx = 1122.5; 
    const contentHeight = editor.scrollHeight;
    const calculatedPages = Math.ceil(contentHeight / pageHeightPx);
    const newPageCount = Math.max(3, calculatedPages);
    setPageCount(newPageCount);
  };

  const saveSnapshot = useCallback((htmlOverride?: string, colsOverride?: string) => {
    if (!editorRef.current || isInternalChange.current) return;
    const currentHtml = htmlOverride ?? editorRef.current.innerHTML;
    const currentCols = colsOverride ?? columnLayout;
    setHistory(prev => {
      const current = prev[historyIndex];
      if (current && current.html === currentHtml && current.columnLayout === currentCols) return prev;
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ html: currentHtml, columnLayout: currentCols });
      if (newHistory.length > 51) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 50));
  }, [historyIndex, columnLayout]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const targetIndex = historyIndex - 1;
      const snapshot = history[targetIndex];
      isInternalChange.current = true;
      setHistoryIndex(targetIndex);
      setColumnLayout(snapshot.columnLayout);
      if (editorRef.current) editorRef.current.innerHTML = snapshot.html;
      setTimeout(() => {
        updatePagination();
        isInternalChange.current = false;
      }, 0);
    }
  }, [historyIndex, history]);

  useEffect(() => {
    if (editorRef.current && historyIndex === -1) {
      const initialCv = formatInitialContent();
      editorRef.current.innerHTML = initialCv;
      setHistory([{ html: initialCv, columnLayout: '1' }]);
      setHistoryIndex(0);
      updatePagination();
    }
  }, [data, historyIndex, formatInitialContent]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlKey = isMac ? e.metaKey : e.ctrlKey;
    if (ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'z': e.preventDefault(); handleUndo(); break;
        case 'b': e.preventDefault(); document.execCommand('bold'); saveSnapshot(); break;
        case 'i': e.preventDefault(); document.execCommand('italic'); saveSnapshot(); break;
        case 'u': e.preventDefault(); document.execCommand('underline'); saveSnapshot(); break;
      }
    }
    if (e.key === 'Backspace') {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      const node = range.startContainer;
      let li = node.nodeType === 1 ? (node as HTMLElement) : node.parentElement;
      while (li && li.tagName !== 'LI' && li !== editorRef.current) li = li.parentElement;
      if (li && li.tagName === 'LI' && range.startOffset === 0 && (li.textContent?.trim() === '')) {
        e.preventDefault();
        const ul = li.parentElement;
        li.remove();
        if (ul && ul.children.length === 0) ul.remove();
        saveSnapshot();
        setTimeout(updatePagination, 0);
      }
    } else if (e.key === 'Enter') {
      setTimeout(updatePagination, 10);
    }
  };

  const handleInput = () => {
    updatePagination();
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => saveSnapshot(), 600);
  };

  const executeCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    saveSnapshot();
    updatePagination();
  };

  const handleToggleColumnsSelection = (cols: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      showToast("Select text to apply columns");
      return;
    }
    const range = selection.getRangeAt(0);
    const div = document.createElement('div');
    div.className = 'cv-columns';
    div.style.columnCount = cols;
    try {
      range.surroundContents(div);
    } catch (e) {
      const fragment = range.extractContents();
      div.appendChild(fragment);
      range.insertNode(div);
    }
    saveSnapshot();
    updatePagination();
  };

  const generatePDFOfCV = async (silent: boolean = false, overrideFilename?: string) => {
    if (!editorRef.current) return null;
    setIsExporting(true);
    if (!silent) showToast(`Capturing preview for exact export...`);
    
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const filename = overrideFilename || `My_Optimized_CV_${dateStr}.pdf`;
    
    const PAGE_WIDTH_PX = 793.7;
    const PAGE_HEIGHT_PX = 1122.5;

    const renderContainer = document.createElement('div');
    renderContainer.style.position = 'fixed';
    renderContainer.style.top = '-10000px';
    renderContainer.style.left = '-10000px';
    renderContainer.style.width = `${PAGE_WIDTH_PX}px`;
    renderContainer.style.zIndex = '-9999';
    renderContainer.style.backgroundColor = 'white';
    document.body.appendChild(renderContainer);

    try {
      const jsPDF = (window as any).jspdf?.jsPDF || (window as any).jsPDF;
      const html2canvas = (window as any).html2canvas;

      if (!jsPDF || !html2canvas) {
        throw new Error("Export libraries not found.");
      }

      const originalEditor = editorRef.current;
      const totalHeight = originalEditor.scrollHeight;
      const totalPages = Math.max(1, Math.ceil(totalHeight / PAGE_HEIGHT_PX));
      
      const doc = new jsPDF({
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
        compress: true
      });

      let pagesAdded = 0;

      for (let i = 0; i < totalPages; i++) {
        if (!silent) showToast(`Rendering page ${i + 1} of ${totalPages}...`);

        const pageWrapper = document.createElement('div');
        pageWrapper.style.width = `${PAGE_WIDTH_PX}px`;
        pageWrapper.style.height = `${PAGE_HEIGHT_PX}px`;
        pageWrapper.style.overflow = 'hidden';
        pageWrapper.style.position = 'relative';
        pageWrapper.style.backgroundColor = 'white';

        const pageClone = originalEditor.cloneNode(true) as HTMLElement;
        pageClone.style.position = 'absolute';
        pageClone.style.top = `-${i * PAGE_HEIGHT_PX}px`;
        pageClone.style.left = '0';
        pageClone.style.width = `${PAGE_WIDTH_PX}px`;
        pageClone.style.margin = '0';
        pageClone.style.padding = '0';
        pageClone.style.backgroundColor = 'white';
        pageClone.style.color = 'black';
        pageClone.style.visibility = 'visible';

        const pNumbers = pageClone.querySelectorAll('.preview-page-number');
        pNumbers.forEach(p => p.remove());
        
        const allElements = Array.from(pageClone.querySelectorAll('*')) as HTMLElement[];
        const originalElements = Array.from(originalEditor.querySelectorAll('*')) as HTMLElement[];

        allElements.forEach((el, index) => {
          const originalEl = originalElements[index];
          if (originalEl) {
            const computed = window.getComputedStyle(originalEl);
            el.style.textAlign = computed.textAlign;
            el.style.justifyContent = computed.justifyContent;
            el.style.alignItems = computed.alignItems;
            el.style.display = computed.display;
            el.style.flexDirection = computed.flexDirection;
            el.style.color = 'black';
            el.style.backgroundColor = 'transparent';
            el.style.opacity = '1';
            el.style.visibility = 'visible';
            el.style.columnCount = computed.columnCount;
            el.style.columnGap = computed.columnGap;
            if (el.tagName === 'HR') el.style.borderColor = '#e5e5e5';
          }
        });

        pageWrapper.appendChild(pageClone);
        renderContainer.innerHTML = '';
        renderContainer.appendChild(pageWrapper);

        const textContent = pageClone.innerText.trim();
        const hasContent = textContent.length > 0 || pageClone.querySelector('h1, h2, hr, ul, li');

        if (hasContent) {
          const canvas = await html2canvas(pageWrapper, {
            scale: 4,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            width: PAGE_WIDTH_PX,
            height: PAGE_HEIGHT_PX,
            letterRendering: true
          });

          const imgData = canvas.toDataURL('image/png');
          
          if (pagesAdded > 0) {
            doc.addPage();
          }
          
          doc.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
          pagesAdded++;
        }
      }

      if (pagesAdded > 0) {
        doc.save(filename);
        if (!silent) showToast("PDF Export Successful");
      } else {
        throw new Error("No content detected.");
      }
    } catch (err) {
      console.error("PDF Export Failure:", err);
      if (!silent) showToast("Rendering error. Trying fallback...");
      
      const opt = {
        margin: 0,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      await html2pdf().from(editorRef.current).set(opt).save();
    } finally {
      if (document.body.contains(renderContainer)) {
        document.body.removeChild(renderContainer);
      }
      setIsExporting(false);
    }
  };

  const handleExportPDF = () => {
    generatePDFOfCV();
  };

  return (
    <div className="min-h-screen selection:bg-blue-500/20 transition-colors duration-300 bg-[#121212]">
      <Toolbar 
        onCommand={executeCommand} 
        onToggleColumns={() => handleToggleColumnsSelection('2')}
        onExportPDF={handleExportPDF} 
        onHelpOpen={onOpenHelp}
        onUndo={handleUndo}
        canUndo={historyIndex > 0}
        columnLayout={columnLayout}
        onColumnChange={handleToggleColumnsSelection}
      />
      
      <div className="editor-container" ref={containerRef}>
        {isExporting && (
          <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center transition-opacity">
            <div className="bg-[#1e1e1e] border border-gray-800 p-8 rounded-[28px] shadow-2xl flex flex-col items-center space-y-4">
              <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
              <p className="text-gray-100 font-semibold">Processing document...</p>
            </div>
          </div>
        )}

        <div className="preview-pagination-wrapper">
          <div className="page-sheets-layer">
            {Array.from({ length: pageCount }).map((_, i) => (
              <div key={i} className="a4-sheet-bg">
                <div className="preview-page-number">Page {i + 1}</div>
              </div>
            ))}
          </div>
          <div id="cv-editor" ref={editorRef} contentEditable spellCheck="false" onKeyDown={handleKeyDown} onInput={handleInput} className="transition-all duration-300 antialiased" style={{ columnCount: '1' }} />
        </div>
        
        <div className="max-w-[210mm] mx-auto mt-6 pb-12 flex justify-between items-center px-4 no-print text-[#8e8e93] text-xs font-semibold tracking-wider uppercase opacity-80">
          <span>Standard A4 Preview</span>
          <div className="flex items-center space-x-2">
            <span className="bg-gray-800 px-3 py-1 rounded-full text-gray-400">Pages: {pageCount}</span>
          </div>
        </div>
      </div>

      <div className="toast-container"><div className={`toast ${toast.show ? 'show' : ''}`}>{toast.message}</div></div>
      <div className="fixed bottom-8 right-8 bg-[#1e1e1e]/90 backdrop-blur-xl border border-gray-800 px-5 py-3 rounded-2xl shadow-2xl no-print flex items-center space-x-3 text-sm font-semibold text-[#e0e0e0] hover:scale-105 transition-all cursor-default select-none">
        <div className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span></div>
        <span>Print Fidelity Rendering</span>
      </div>
    </div>
  );
};