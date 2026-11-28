declare const __GMP_API_KEY__: string | undefined;

export function getGoogleMapsApiKey(): string {
  const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const fallbackKey = typeof __GMP_API_KEY__ !== 'undefined' ? __GMP_API_KEY__ : '';
  return (viteKey || fallbackKey || '').trim();
}

export const GOOGLE_MAPS_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
export const GOOGLE_MAPS_DEMO_MAP_ID = 'DEMO_MAP_ID';
