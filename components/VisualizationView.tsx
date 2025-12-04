import React from 'react';
import { PageNode } from '../types';
import { Home, ShoppingBag, ShieldCheck, HelpCircle, FileText, Globe } from 'lucide-react';

interface VisualizationViewProps {
  pages: PageNode[];
}

const getIconForType = (type: string) => {
  switch (type) {
    case 'core': return <Home className="w-4 h-4" />;
    case 'product': return <ShoppingBag className="w-4 h-4" />;
    case 'tm-intent': return <ShieldCheck className="w-4 h-4" />;
    case 'support': return <HelpCircle className="w-4 h-4" />;
    case 'blog': return <FileText className="w-4 h-4" />;
    case 'faq': return <HelpCircle className="w-4 h-4" />;
    default: return <Globe className="w-4 h-4" />;
  }
};

const getColorForType = (type: string) => {
  switch (type) {
    case 'core': return 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200';
    case 'product': return 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200';
    case 'tm-intent': return 'bg-amber-500/20 border-amber-500/50 text-amber-200';
    case 'support': return 'bg-slate-500/20 border-slate-500/50 text-slate-200';
    case 'blog': return 'bg-pink-500/20 border-pink-500/50 text-pink-200';
    default: return 'bg-slate-700/50 border-slate-600 text-slate-300';
  }
};

const VisualizationView: React.FC<VisualizationViewProps> = ({ pages }) => {
  // Group pages by type for a "Clustered" visualization
  const groups = {
    core: pages.filter(p => p.page_type === 'core'),
    products: pages.filter(p => p.page_type === 'product'),
    tmIntent: pages.filter(p => p.page_type === 'tm-intent'),
    support: pages.filter(p => p.page_type === 'support' || p.page_type === 'faq'),
    content: pages.filter(p => p.page_type === 'blog' || p.page_type === 'other'),
  };

  const renderGroup = (title: string, groupPages: PageNode[], colorClass: string) => {
    if (groupPages.length === 0) return null;
    return (
      <div className={`flex flex-col gap-4 p-4 rounded-xl border border-dashed border-slate-700 bg-slate-800/20`}>
        <h3 className={`text-sm font-bold uppercase tracking-wider ${colorClass} w-fit px-2 py-1 rounded`}>
          {title} <span className="opacity-60 text-xs ml-1">({groupPages.length})</span>
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {groupPages.map(page => (
            <div 
              key={page.order} 
              className={`p-3 rounded-lg border ${getColorForType(page.page_type)} flex flex-col gap-2 hover:bg-opacity-30 transition-colors`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {getIconForType(page.page_type)}
                  <span className="font-thai line-clamp-1">{page.suggested_title}</span>
                </div>
                <span className="text-[10px] bg-black/30 px-1.5 py-0.5 rounded text-slate-400 font-mono">
                  {page.url}
                </span>
              </div>
              <p className="text-xs opacity-70 font-thai line-clamp-2">{page.seo_focus}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto p-4 custom-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-min">
        {/* Core typically spans full width or is first */}
        <div className="md:col-span-2 xl:col-span-1">
           {renderGroup("Core & Landing", groups.core, "text-indigo-400")}
        </div>
        
        {/* High Intent & Products */}
        <div className="flex flex-col gap-6">
          {renderGroup("Commercial Intent (TM)", groups.tmIntent, "text-amber-400")}
          {renderGroup("Product Catalog", groups.products, "text-emerald-400")}
        </div>

        {/* Content & Support */}
        <div className="flex flex-col gap-6">
          {renderGroup("Knowledge & Blog", groups.content, "text-pink-400")}
          {renderGroup("Support & Trust", groups.support, "text-slate-400")}
        </div>
      </div>
    </div>
  );
};

export default VisualizationView;
