// Dossier helper for this entry: builds the dossier object main.ts writes.
// NOTE: written for this entry because the competition starter's vendored
// library was not available in the existing local kit; format mirrors the
// brief (title, summary, controls, files, screenshots).
export interface Dossier {
  title: string;
  summary: string;
  controls: string;
  files: string[];
  screenshots: string[];
}

export function buildDossier(d: Dossier): string {
  return JSON.stringify(d, null, 2) + "\n";
}
