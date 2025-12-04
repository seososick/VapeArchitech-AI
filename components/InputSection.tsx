
import React from 'react';
import { GeneratorInputs } from '../types';
import { Settings2, Type, Hash, MessageSquare, Key } from 'lucide-react';

interface InputSectionProps {
  inputs: GeneratorInputs;
  setInputs: React.Dispatch<React.SetStateAction<GeneratorInputs>>;
  onGenerate: () => void;
  isLoading: boolean;
}

const TONE_OPTIONS = [
  "เป็นกันเอง มืออาชีพ",
  "จริงจัง เน้นข้อมูล",
  "สายปั่น ขำ ๆ แต่ไม่หยาบ",
  "หรูหรา พรีเมียม",
  "วัยรุ่น ทันสมัย กระชับ"
];

const InputSection: React.FC<InputSectionProps> = ({ inputs, setInputs, onGenerate, isLoading }) => {
  
  const handleChange = (field: keyof GeneratorInputs, value: string | number) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 shadow-xl h-fit">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
        <Settings2 className="w-6 h-6 text-brand-400" />
        <h2 className="text-xl font-semibold text-white font-thai">Configuration</h2>
      </div>

      <div className="space-y-5">
        
        {/* API Key */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-400" /> Gemini API Key
          </label>
          <input
            type="password"
            value={inputs.apiKey}
            onChange={(e) => handleChange('apiKey', e.target.value)}
            placeholder="Enter your Gemini API Key"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all outline-none"
          />
          <p className="text-[10px] text-slate-500 mt-1">
            Don't have a key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-brand-400 hover:underline">Get one here</a>.
          </p>
        </div>

        <div className="h-px bg-slate-700/50 my-2"></div>

        {/* Website Name */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <Type className="w-4 h-4" /> Website Name
          </label>
          <input
            type="text"
            value={inputs.websiteName}
            onChange={(e) => handleChange('websiteName', e.target.value)}
            placeholder="e.g. MyVapeShop"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        {/* Brand Name */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <Type className="w-4 h-4" /> Target Brand Name
          </label>
          <input
            type="text"
            value={inputs.brandName}
            onChange={(e) => handleChange('brandName', e.target.value)}
            placeholder="e.g. Relx, Infy, Marbo"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        {/* Total Pages */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <Hash className="w-4 h-4" /> Total Pages target
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="5"
              max="50"
              value={inputs.totalPages}
              onChange={(e) => handleChange('totalPages', parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <span className="bg-slate-900 px-3 py-1 rounded-md border border-slate-700 text-brand-300 font-mono w-16 text-center">
              {inputs.totalPages}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            AI will prioritize core pages first, then add high-value content.
          </p>
        </div>

        {/* Tone of Voice */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> Tone of Voice (Thai)
          </label>
          <select
            value={inputs.toneOfVoice}
            onChange={(e) => handleChange('toneOfVoice', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none font-thai"
          >
            {TONE_OPTIONS.map((tone) => (
              <option key={tone} value={tone}>{tone}</option>
            ))}
            <option value="custom">Custom...</option>
          </select>
          {!TONE_OPTIONS.includes(inputs.toneOfVoice) && inputs.toneOfVoice !== 'custom' && (
             <input
             type="text"
             value={inputs.toneOfVoice}
             onChange={(e) => handleChange('toneOfVoice', e.target.value)}
             className="w-full mt-2 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-brand-500 outline-none font-thai"
             placeholder="Describe your tone..."
           />
          )}
        </div>

        <button
          onClick={onGenerate}
          disabled={isLoading || !inputs.websiteName || !inputs.brandName}
          className={`w-full py-4 rounded-lg font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg ${
            isLoading || !inputs.websiteName || !inputs.brandName
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : 'bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/20 hover:shadow-brand-500/40'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Thinking...
            </>
          ) : (
            'Generate Structure'
          )}
        </button>
      </div>
    </div>
  );
};

export default InputSection;
