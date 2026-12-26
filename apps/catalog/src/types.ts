import type { sourceFilters } from './library.mjs';

export type SourceFilter = typeof sourceFilters[number];

// Resolved catalog entry used by the website.
export interface IconRecord {
  exportName: string;
  name: string;
  label: { en: string; zh: string };
  tags: string[];
  actions: string[];
  path: string;
  source: Exclude<SourceFilter, 'all'>;
  mdi?: string;
}
