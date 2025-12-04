import React from 'react';
import { PageNode } from '../types';

interface TableViewProps {
  pages: PageNode[];
}

const TableView: React.FC<TableViewProps> = ({ pages }) => {
  return (
    <div className="h-full overflow-auto custom-scrollbar rounded-lg border border-slate-700 bg-slate-900">
      <table className="w-full text-left text-sm text-slate-400">
        <thead className="bg-slate-800 text-slate-200 uppercase font-semibold sticky top-0 z-10">
          <tr>
            <th className="px-6 py-4 border-b border-slate-700 w-16 text-center">#</th>
            <th className="px-6 py-4 border-b border-slate-700 w-32">Type</th>
            <th className="px-6 py-4 border-b border-slate-700 w-48">URL</th>
            <th className="px-6 py-4 border-b border-slate-700 min-w-[200px]">Title (Thai)</th>
            <th className="px-6 py-4 border-b border-slate-700 min-w-[250px]">SEO Focus</th>
            <th className="px-6 py-4 border-b border-slate-700 min-w-[200px]">Internal Links</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {pages.map((page) => (
            <tr key={page.order} className="hover:bg-slate-800/50 transition-colors">
              <td className="px-6 py-4 text-center font-mono text-xs">{page.order}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border
                  ${page.page_type === 'core' ? 'bg-indigo-900/30 text-indigo-300 border-indigo-700' : 
                    page.page_type === 'product' ? 'bg-emerald-900/30 text-emerald-300 border-emerald-700' :
                    page.page_type === 'tm-intent' ? 'bg-amber-900/30 text-amber-300 border-amber-700' :
                    'bg-slate-800 text-slate-400 border-slate-700'}`}>
                  {page.page_type}
                </span>
              </td>
              <td className="px-6 py-4 font-mono text-xs text-brand-300">{page.url}</td>
              <td className="px-6 py-4 font-thai text-white">{page.suggested_title}</td>
              <td className="px-6 py-4 font-thai text-xs leading-relaxed">{page.seo_focus}</td>
              <td className="px-6 py-4 font-thai text-xs italic opacity-75">{page.internal_link_role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TableView;
