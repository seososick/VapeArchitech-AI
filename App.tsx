import React, { useState, useCallback } from 'react';
import { Layout, Table, Network, Code, Download, Info, Copy, Check, Search } from 'lucide-react';
import { SiteStructureResponse, GeneratorInputs, DEFAULT_INPUTS } from './types';
import { generateSiteStructure } from './services/geminiService';
import InputSection from './components/InputSection';
import VisualizationView from './components/VisualizationView';
import TableView from './components/TableView';
import SEOReportView from './components/SEOReportView';

function App() {
  const [inputs, setInputs] = useState<GeneratorInputs>(DEFAULT_INPUTS);
  const [result, setResult] = useState<SiteStructureResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'visual' | 'table' | 'seo' | 'json'>('visual');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateSiteStructure(inputs);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, [inputs]);

  const handleDownload = () => {
    if (!result) return;
    const jsonString = JSON.stringify(result, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `${inputs.websiteName}_structure.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateMarkdown = (data: SiteStructureResponse) => {
    const lines: string[] = [];
    lines.push(`## 🏗️ ${data.website_name} - ${data.brand_name}`);
    lines.push(``);
    lines.push(`**จำนวน ${data.total_pages} หน้า - ${data.tone_of_voice}**`);
    lines.push(``);
    lines.push(`### โครงสร้าง URL:`);
    lines.push(``);
    
    data.pages.forEach(p => {
      // Format: - /url (Page Key) [Page Title]
      lines.push(`- ${p.url} (${p.page_key}) [${p.suggested_title}]`);
    });
    
    lines.push(``);
    lines.push(`### รายละเอียด SEO (ตัวอย่าง):`);
    
    // Add detailed table for high priority pages only to keep markdown concise
    data.pages
      .filter(p => p.priority_for_content === 1)
      .forEach(p => {
         lines.push(``);
         lines.push(`#### ${p.page_key} (${p.url})`);
         lines.push(`| Field | Content |`);
         lines.push(`|---|---|`);
         lines.push(`| Title | ${p.suggested_title} |`);
         lines.push(`| Desc | ${p.meta_description} |`);
         lines.push(`| Main KW | ${p.main_keywords?.join(', ') || '-'} |`);
      });

    return lines.join('\n');
  };

  const handleCopyMarkdown = () => {
    if (!result) return;
    const markdown = generateMarkdown(result);
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Network className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl text-white tracking-tight">
              Vape<span className="text-brand-400">Architect</span> AI
            </h1>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Info className="w-3 h-3" />
            <span>Powered by Gemini 2.5 Flash</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Input */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-6">
          <InputSection 
            inputs={inputs} 
            setInputs={setInputs} 
            onGenerate={handleGenerate} 
            isLoading={loading} 
          />
          
          {/* Instructions / Context */}
          <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-800 text-sm text-slate-400 leading-relaxed">
            <h3 className="text-slate-200 font-semibold mb-2">How it works</h3>
            <p className="mb-2">
              This tool uses advanced AI to plan a <strong>single-brand vape e-commerce</strong> site structure.
            </p>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              <li>Generates TM-specific keywords</li>
              <li>Plans internal linking strategy</li>
              <li>Balances commercial & informational intent</li>
              <li>Outputs fully structured JSON data</li>
            </ul>
          </div>
        </div>

        {/* Right Area: Output */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col h-[calc(100vh-8rem)]">
          
          {/* Tabs & Actions */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 overflow-x-auto">
              <button
                onClick={() => setViewMode('visual')}
                className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  viewMode === 'visual' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layout className="w-4 h-4" /> Visual
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  viewMode === 'table' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Table className="w-4 h-4" /> Data
              </button>
              <button
                onClick={() => setViewMode('seo')}
                className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  viewMode === 'seo' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Search className="w-4 h-4" /> SEO Details
              </button>
              <button
                onClick={() => setViewMode('json')}
                className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  viewMode === 'json' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Code className="w-4 h-4" /> JSON
              </button>
            </div>

            {result && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleCopyMarkdown}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-300 hover:text-white transition-colors bg-slate-900/50 rounded-lg border border-transparent hover:border-slate-700 whitespace-nowrap"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy Markdown"}
                </button>
                <button 
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-300 hover:text-white transition-colors bg-slate-900/50 rounded-lg border border-transparent hover:border-slate-700 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" /> Export
                </button>
              </div>
            )}
          </div>

          {/* Content Area */}
          <div className="flex-1 bg-slate-900/30 border border-slate-800 rounded-xl overflow-hidden relative backdrop-blur-sm">
            {loading && (
              <div className="absolute inset-0 bg-slate-900/80 z-20 flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-brand-400 font-mono animate-pulse">Architecting Site Structure...</p>
                <p className="text-slate-500 text-xs mt-2">Generating Keywords & Meta Tags</p>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 z-10 flex items-center justify-center p-8">
                <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 max-w-lg text-center">
                  <h3 className="text-red-400 font-bold text-lg mb-2">Generation Failed</h3>
                  <p className="text-red-200/80 text-sm mb-4">{error}</p>
                  <p className="text-xs text-red-200/50">Ensure your API Key is valid and try again.</p>
                </div>
              </div>
            )}

            {!result && !loading && !error && (
              <div className="h-full flex flex-col items-center justify-center text-slate-600">
                <Network className="w-16 h-16 mb-4 opacity-20" />
                <p>Enter details on the left to generate a site structure.</p>
              </div>
            )}

            {result && !loading && (
              <div className="h-full">
                {/* Global Notes Bar */}
                <div className="bg-indigo-900/20 border-b border-indigo-500/20 p-4 flex items-start gap-3">
                  <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-indigo-200/90 font-thai leading-relaxed">
                    <span className="font-semibold text-indigo-400 uppercase text-xs tracking-wider block mb-1">Strategy Note:</span>
                    {result.global_notes}
                  </p>
                </div>

                {/* Main Views */}
                <div className="h-[calc(100%-80px)]">
                  {viewMode === 'visual' && <VisualizationView pages={result.pages} />}
                  {viewMode === 'table' && <TableView pages={result.pages} />}
                  {viewMode === 'seo' && <SEOReportView pages={result.pages} websiteName={result.website_name || inputs.websiteName} />}
                  {viewMode === 'json' && (
                    <pre className="p-6 h-full overflow-auto text-xs font-mono text-slate-300 custom-scrollbar">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;