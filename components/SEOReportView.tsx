import React, { useState } from 'react';
import { PageNode } from '../types';
import { Globe, FileText, Tag, Link, Copy, Check, ClipboardCopy } from 'lucide-react';

interface SEOReportViewProps {
  pages: PageNode[];
  websiteName: string;
}

const SEOReportView: React.FC<SEOReportViewProps> = ({ pages, websiteName }) => {
  const [copiedState, setCopiedState] = useState<string | null>(null);

  const formatFullUrl = (path: string) => {
    let domain = websiteName.trim();
    // Remove existing protocol if typed by user to normalize
    domain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    return `https://${domain}${path}`;
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedState(id);
    setTimeout(() => setCopiedState(null), 2000);
  };

  const handleCopyBrief = (page: PageNode) => {
    const mainKw = page.main_keywords?.join('<br>') || '-';
    const secKw = page.secondary_keywords?.join('<br>') || '-';
    const fullUrl = formatFullUrl(page.url);
    
    // HTML Table format for Google Docs/Word
    const html = `
      <table border="1" cellspacing="0" cellpadding="10" style="border-collapse: collapse; width: 100%; font-family: sans-serif; border: 1px solid #333;">
        <tr>
          <td style="background-color: #dbeafe; width: 25%; font-weight: bold; color: #1e3a8a; border: 1px solid #333;">Page Type</td>
          <td style="border: 1px solid #333;">${page.page_type} (${page.page_key})</td>
        </tr>
        <tr>
          <td style="background-color: #bfdbfe; font-weight: bold; color: #1e3a8a; border: 1px solid #333;">Main Keywords</td>
          <td style="border: 1px solid #333;">${mainKw}</td>
        </tr>
        <tr>
          <td style="background-color: #bfdbfe; font-weight: bold; color: #1e3a8a; border: 1px solid #333;">Additional Keywords</td>
          <td style="border: 1px solid #333;">${secKw}</td>
        </tr>
        <tr>
          <td style="background-color: #bfdbfe; font-weight: bold; color: #1e3a8a; border: 1px solid #333;">Full URL</td>
          <td style="border: 1px solid #333;"><a href="${fullUrl}">${fullUrl}</a></td>
        </tr>
        <tr>
          <td style="background-color: #bfdbfe; font-weight: bold; color: #1e3a8a; border: 1px solid #333;">SEO Title (${page.suggested_title.length})</td>
          <td style="border: 1px solid #333;">${page.suggested_title}</td>
        </tr>
        <tr>
          <td style="background-color: #bfdbfe; font-weight: bold; color: #1e3a8a; border: 1px solid #333;">Meta Description (${page.meta_description.length})</td>
          <td style="border: 1px solid #333;">${page.meta_description}</td>
        </tr>
      </table>
    `;

    const blob = new Blob([html], { type: 'text/html' });
    const item = new ClipboardItem({ 'text/html': blob });
    
    navigator.clipboard.write([item]).then(() => {
      setCopiedState(`brief-${page.order}`);
      setTimeout(() => setCopiedState(null), 2000);
    }).catch(err => {
      console.error('Failed to copy html: ', err);
      // Fallback to text if HTML fails
      const text = `Title: ${page.suggested_title}\nDesc: ${page.meta_description}\nURL: ${fullUrl}`;
      navigator.clipboard.writeText(text);
      setCopiedState(`brief-${page.order}`);
      setTimeout(() => setCopiedState(null), 2000);
    });
  };

  return (
    <div className="h-full overflow-y-auto custom-scrollbar p-6 space-y-12">
      {pages.map((page) => {
        const fullUrl = formatFullUrl(page.url);
        
        return (
          <div key={page.order} className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-lg">
            
            {/* Header */}
            <div className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-brand-900 text-brand-300 font-mono font-bold text-sm border border-brand-700">
                  {page.order}
                </span>
                <div>
                  <h3 className="font-bold text-white text-lg font-thai">{page.page_key}</h3>
                  <span className="text-xs text-slate-400 uppercase tracking-wider">{page.page_type} page</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="bg-slate-950 px-3 py-1.5 rounded text-xs font-mono text-brand-400 border border-slate-800 hidden md:block">
                  {page.url}
                </div>
                <button
                  onClick={() => handleCopyBrief(page)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-medium transition-colors shadow-lg shadow-indigo-500/20"
                >
                  {copiedState === `brief-${page.order}` ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <ClipboardCopy className="w-3.5 h-3.5" />
                  )}
                  {copiedState === `brief-${page.order}` ? 'Copied Brief!' : 'Copy Brief for Doc'}
                </button>
              </div>
            </div>

            {/* Table Structure */}
            <div className="grid grid-cols-12 divide-y divide-slate-800 text-sm">
              
              {/* Main Keywords */}
              <div className="col-span-12 md:col-span-3 bg-slate-800/50 p-4 font-semibold text-slate-300 flex items-start gap-2 border-r border-slate-800/50">
                <Tag className="w-4 h-4 mt-0.5 text-indigo-400" /> Main Keywords
              </div>
              <div className="col-span-12 md:col-span-9 p-4 bg-slate-900/50">
                <div className="flex flex-wrap gap-2">
                  {page.main_keywords && page.main_keywords.length > 0 ? (
                    page.main_keywords.map((kw, idx) => (
                      <span key={idx} className="bg-indigo-500/10 text-indigo-300 px-2 py-1 rounded border border-indigo-500/20 text-xs font-thai">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 italic">No keywords generated</span>
                  )}
                </div>
              </div>

              {/* Secondary Keywords */}
              <div className="col-span-12 md:col-span-3 bg-slate-800/50 p-4 font-semibold text-slate-300 flex items-start gap-2 border-r border-slate-800/50">
                <Tag className="w-4 h-4 mt-0.5 text-slate-500" /> Related Keywords
              </div>
              <div className="col-span-12 md:col-span-9 p-4 bg-slate-900/50">
                <div className="flex flex-wrap gap-2">
                  {page.secondary_keywords && page.secondary_keywords.length > 0 ? (
                    page.secondary_keywords.map((kw, idx) => (
                      <span key={idx} className="bg-slate-700/30 text-slate-400 px-2 py-1 rounded border border-slate-700 text-xs font-thai">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 italic">No keywords generated</span>
                  )}
                </div>
              </div>

              {/* URL Row */}
              <div className="col-span-12 md:col-span-3 bg-slate-800/50 p-4 font-semibold text-slate-300 flex items-center gap-2 border-r border-slate-800/50">
                <Link className="w-4 h-4 text-emerald-400" /> Full URL
              </div>
              <div className="col-span-12 md:col-span-9 p-4 font-mono text-emerald-400/90 text-xs flex items-center justify-between group">
                <a href={fullUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {fullUrl}
                </a>
                <button 
                  onClick={() => handleCopyText(fullUrl, `url-${page.order}`)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-700 rounded transition-all"
                  title="Copy URL"
                >
                  {copiedState === `url-${page.order}` ? <Check className="w-3 h-3 text-green-400"/> : <Copy className="w-3 h-3 text-slate-400"/>}
                </button>
              </div>

              {/* SEO Title */}
              <div className="col-span-12 md:col-span-3 bg-slate-800/50 p-4 font-semibold text-slate-300 flex items-center gap-2 border-r border-slate-800/50">
                <FileText className="w-4 h-4 text-amber-400" /> Title Tag
              </div>
              <div className="col-span-12 md:col-span-9 p-4 group">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="font-thai text-white">{page.suggested_title}</div>
                  <button 
                    onClick={() => handleCopyText(page.suggested_title, `title-${page.order}`)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-700 rounded transition-all flex-shrink-0"
                    title="Copy Title"
                  >
                    {copiedState === `title-${page.order}` ? <Check className="w-3.5 h-3.5 text-green-400"/> : <Copy className="w-3.5 h-3.5 text-slate-400"/>}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden max-w-[200px]">
                      <div 
                        className={`h-full ${page.suggested_title?.length > 70 ? 'bg-red-500' : 'bg-amber-500'}`} 
                        style={{ width: `${Math.min((page.suggested_title?.length || 0) / 70 * 100, 100)}%` }}
                      />
                  </div>
                  <span className={`text-xs font-mono ${page.suggested_title?.length > 70 ? 'text-red-400' : 'text-slate-500'}`}>
                      {page.suggested_title?.length || 0} / 60-70 chars
                  </span>
                </div>
              </div>

              {/* Meta Description */}
              <div className="col-span-12 md:col-span-3 bg-slate-800/50 p-4 font-semibold text-slate-300 flex items-center gap-2 border-r border-slate-800/50">
                <FileText className="w-4 h-4 text-blue-400" /> Meta Description
              </div>
              <div className="col-span-12 md:col-span-9 p-4 group">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="font-thai text-slate-300 text-sm">{page.meta_description}</div>
                  <button 
                    onClick={() => handleCopyText(page.meta_description, `desc-${page.order}`)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-700 rounded transition-all flex-shrink-0"
                    title="Copy Description"
                  >
                    {copiedState === `desc-${page.order}` ? <Check className="w-3.5 h-3.5 text-green-400"/> : <Copy className="w-3.5 h-3.5 text-slate-400"/>}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden max-w-[200px]">
                      <div 
                        className={`h-full ${page.meta_description?.length > 160 ? 'bg-red-500' : 'bg-blue-500'}`} 
                        style={{ width: `${Math.min((page.meta_description?.length || 0) / 160 * 100, 100)}%` }}
                      />
                  </div>
                  <span className={`text-xs font-mono ${page.meta_description?.length > 160 ? 'text-red-400' : 'text-slate-500'}`}>
                      {page.meta_description?.length || 0} / 150-160 chars
                  </span>
                </div>
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SEOReportView;