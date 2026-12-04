// Kit colours used to draw the small jerseys (team main-kit colours; not replicas of official designs).
import { byId } from './franchises';
export interface KitColours { body: string; trim: string; text: string; line: string }
const K: Record<string, KitColours> = {
  csk: { body: '#F9CD05', trim: '#1D428A', text: '#1D428A', line: '#C9A300' },
  mi: { body: '#004BA0', trim: '#D1AB3E', text: '#FFFFFF', line: '#00306A' },
  rcb: { body: '#D11D26', trim: '#1A1A1A', text: '#FFFFFF', line: '#8E1219' },
  kkr: { body: '#3A225D', trim: '#D4AF37', text: '#F3D77A', line: '#24143C' },
  rr: { body: '#EA1A85', trim: '#254AA5', text: '#FFFFFF', line: '#A8105E' },
  srh: { body: '#FF822A', trim: '#1A1A1A', text: '#1A1A1A', line: '#C85F16' },
  dc: { body: '#17479E', trim: '#EF1B23', text: '#FFFFFF', line: '#0D2F6B' },
  pbks: { body: '#DD1F2D', trim: '#B9BBBE', text: '#FFFFFF', line: '#9A1520' },
  gt: { body: '#1B2133', trim: '#B5985A', text: '#E8D9B0', line: '#0D111C' },
  lsg: { body: '#0E4DA4', trim: '#F48A1F', text: '#FFFFFF', line: '#093270' },
  dch: { body: '#1F3A68', trim: '#C0C0C0', text: '#FFFFFF', line: '#122544' },
  ktk: { body: '#F26B21', trim: '#5B2C83', text: '#FFFFFF', line: '#B84C12' },
  pwi: { body: '#2EA1DB', trim: '#0A2340', text: '#0A2340', line: '#1E7BAA' },
  rps: { body: '#5E2D79', trim: '#E8478F', text: '#FFFFFF', line: '#3E1C52' },
  gl: { body: '#E85B24', trim: '#F6A21A', text: '#FFFFFF', line: '#B04315' },
};
const NEUTRAL: KitColours = { body: '#E6E1D3', trim: '#B9B3A3', text: '#3B3933', line: '#B9B3A3' };
export const kitOf = (team?: string | null): KitColours => (team && K[team]) || (team && byId[team] ? { ...NEUTRAL, body: byId[team].color, text: byId[team].ink } : NEUTRAL);
