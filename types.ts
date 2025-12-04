
export interface PageNode {
  order: number;
  page_key: string;
  page_type: 'core' | 'tm-intent' | 'product' | 'support' | 'blog' | 'faq' | 'other';
  url: string;
  suggested_title: string;
  meta_description: string; // New: Strict SEO meta description
  main_keywords: string[]; // New: List of main keywords
  secondary_keywords: string[]; // New: List of related/LSI keywords
  suggested_h1: string;
  seo_focus: string;
  short_description: string;
  is_required_for_all_sites: boolean;
  priority_for_content: 1 | 2 | 3;
  internal_link_role: string;
  notes: string;
  parent_key?: string; // Optional: for hierarchy
}

export interface SiteStructureResponse {
  website_name: string;
  brand_name: string;
  total_pages: number;
  tone_of_voice: string;
  global_notes: string;
  pages: PageNode[];
}

export interface GeneratorInputs {
  apiKey: string; // New: User provided API key
  websiteName: string;
  brandName: string;
  totalPages: number;
  toneOfVoice: string;
}

export const DEFAULT_INPUTS: GeneratorInputs = {
  apiKey: '',
  websiteName: '',
  brandName: '',
  totalPages: 10,
  toneOfVoice: 'เป็นกันเอง มืออาชีพ',
};
