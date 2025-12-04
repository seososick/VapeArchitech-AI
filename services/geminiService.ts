
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SiteStructureResponse, GeneratorInputs } from "../types";

// Define the schema for structured output to ensure valid JSON matching our interface
const pageSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    order: { type: Type.INTEGER },
    page_key: { type: Type.STRING },
    parent_key: { type: Type.STRING, description: "The page_key of the parent page (e.g., 'products' for 'products/pod-close'). Leave empty if top-level." },
    page_type: { type: Type.STRING, enum: ['core', 'tm-intent', 'product', 'support', 'blog', 'faq', 'other'] },
    url: { type: Type.STRING },
    suggested_title: { type: Type.STRING },
    meta_description: { type: Type.STRING },
    main_keywords: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of 5-8 high volume, direct intent keywords for this page."
    },
    secondary_keywords: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of 5-8 related LSI, long-tail, or question-based keywords."
    },
    suggested_h1: { type: Type.STRING },
    seo_focus: { type: Type.STRING },
    short_description: { type: Type.STRING },
    is_required_for_all_sites: { type: Type.BOOLEAN },
    priority_for_content: { type: Type.INTEGER },
    internal_link_role: { type: Type.STRING },
    notes: { type: Type.STRING },
  },
  required: [
    "order", "page_key", "page_type", "url", "suggested_title", 
    "meta_description", "main_keywords", "secondary_keywords",
    "suggested_h1", "seo_focus", "short_description", 
    "is_required_for_all_sites", "priority_for_content", 
    "internal_link_role", "notes"
  ]
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    website_name: { type: Type.STRING },
    brand_name: { type: Type.STRING },
    total_pages: { type: Type.INTEGER },
    tone_of_voice: { type: Type.STRING },
    global_notes: { type: Type.STRING },
    pages: {
      type: Type.ARRAY,
      items: pageSchema
    }
  },
  required: ["website_name", "brand_name", "total_pages", "tone_of_voice", "global_notes", "pages"]
};

export const generateSiteStructure = async (inputs: GeneratorInputs): Promise<SiteStructureResponse> => {
  // Use user input key if available, otherwise fallback to env
  const apiKey = inputs.apiKey || process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please enter your Gemini API Key.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
You are an expert SEO information architect and e-commerce strategist.

Your job: 
Given a website name, a vape brand name, a desired total number of pages, and a tone of voice, you must design a complete, scalable web structure for a **single-brand e-commerce TM (trademark) website** that sells only that vape brand.

### Domain rules

1. The website is a **single-brand e-commerce site** for an electronic cigarette / vape brand. 
2. You must think like:
   - an SEO specialist (TM keywords, commercial intent, brand SERP coverage),
   - an information architect (clean hierarchy, internal linking potential),
   - a CRO specialist (minimal friction to buy).

3. You must always output in **Thai language** for all human-facing text (titles, descriptions, notes), but:
   - Keep URLs in lowercase,
   - Use English letters for brand name if it is normally written in English,
   - Use hyphens \`-\` as separators in slugs.

4. The “tone_of_voice” input controls only the **style of page titles / descriptions / notes**, not the structure logic. 

### Structure Logic (Hierarchy)
- Use **parent_key** to indicate hierarchy. For example, if you have a product category page, individual products should map to it.
- **Flat vs Nested**: You can decide if the URL structure should be flat (e.g. /product-name) or nested (e.g. /products/product-name) based on what is best for SEO for this specific brand. Reflected in the \`url\` field.

### Keyword & Metadata Logic (Important)

For EVERY page, you must perform specific keyword research:
- **main_keywords**: Provide 5-8 high-intent keywords relevant to that specific page (e.g., "[brand] ราคา", "น้ำยา [brand]").
- **secondary_keywords**: Provide 5-8 related keywords, variations, common misspellings, or long-tail questions (e.g., "[brand] ซื้อที่ไหน", "วิธีใช้ [brand]").
- **meta_description**: Write a compelling, click-worthy SEO description (approx 130-150 characters) including the main keywords.
- **suggested_title**: Write an SEO-optimized Title Tag (approx 50-60 characters).

### Mandatory logic

For every website, you MUST:

- Decide **which pages are critical** for:
  - Covering brand search intent (brand name, price, review, genuine/authentic, how to order, etc.)
  - Allowing basic e-commerce flow (home → list → product → order/contact)

- Create at least these conceptual areas (even if page counts are low):
  1. Entry & trust (homepage / about / why this brand)
  2. Product discovery (product hub, category/collection pages, or “รุ่นยอดนิยม” pages)
  3. High-intent TM pages (e.g. “[brand] ราคา”, “[brand] รีวิว”, “[brand] ของแท้”, “ซื้อ [brand] ที่ไหน”)
  4. Conversion support (contact / order guide / shipping & payment info)
  5. Optional knowledge hub (blog/guide/FAQ) if there are enough pages.

### Page count logic

You receive an integer \`total_pages\`.  
You must:

1. **Reserve the first few pages** for “critical TM + e-commerce” pages. Prioritize high intent.

2. If \`total_pages\` is larger than this minimum, you MUST **decide yourself** which extra pages give the best SEO & business leverage.

3. If \`total_pages\` is **less than** the number of pages you ideally want, **compress your architecture**.

Think carefully before deciding which pages to include.  
Your main job is **deciding the best mix of pages** for SEO + conversion, then describing them clearly in Thai with the requested tone of voice.
`;

  const userPrompt = `
Create a TM-style single-brand vape e-commerce web structure with the following inputs:

- Website name: ${inputs.websiteName}
- Brand name: ${inputs.brandName}
- Total pages: ${inputs.totalPages}
- Tone of voice: ${inputs.toneOfVoice}

Follow your system rules and return JSON only.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.75, // Slightly higher for diverse keyword generation
      }
    });

    if (!response.text) {
        throw new Error("No response text received from Gemini.");
    }

    const data = JSON.parse(response.text) as SiteStructureResponse;
    return data;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
