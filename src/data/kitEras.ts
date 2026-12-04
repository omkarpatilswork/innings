// Main kit colours by era, used to draw illustrated kits. Colours follow each era's main kit; the drawing and its
// motif are Innings illustrations, not reproductions of official kit designs.
export interface KitEra { from: number; to: number; body: string; trim: string; accent: string; text: string }
const E = (from: number, to: number, body: string, trim: string, accent: string, text = '#FFFFFF'): KitEra => ({ from, to, body, trim, accent, text });
export const kitEras: Record<string, KitEra[]> = {
  csk: [E(2008, 2027, '#F9CD05', '#1D428A', '#E8A800', '#1D428A')],
  mi: [E(2008, 2027, '#004BA0', '#D1AB3E', '#0A2F6B')],
  rcb: [E(2008, 2010, '#D11D26', '#D4AF37', '#8E1219'), E(2011, 2020, '#D11D26', '#1A1A1A', '#8E1219'), E(2021, 2027, '#C8102E', '#1B2A4A', '#D4AF37')],
  kkr: [E(2008, 2010, '#1A1A1A', '#D4AF37', '#3A3A3A', '#F3D77A'), E(2011, 2027, '#3A225D', '#D4AF37', '#24143C', '#F3D77A')],
  rr: [E(2008, 2017, '#1B3A8C', '#D4AF37', '#EA1A85'), E(2018, 2019, '#1B3A8C', '#EA1A85', '#D4AF37'), E(2020, 2027, '#EA1A85', '#254AA5', '#A8105E')],
  srh: [E(2013, 2027, '#FF822A', '#1A1A1A', '#E0611A', '#1A1A1A')],
  dc: [E(2008, 2010, '#C8102E', '#17479E', '#8E0E22'), E(2011, 2027, '#17479E', '#EF1B23', '#0D2F6B')],
  pbks: [E(2008, 2027, '#DD1F2D', '#B9BBBE', '#9A1520')],
  gt: [E(2022, 2027, '#1B2133', '#B5985A', '#2A3350', '#E8D9B0')],
  lsg: [E(2022, 2023, '#2FA3DA', '#F48A1F', '#1C7FB0'), E(2024, 2027, '#0E4DA4', '#F48A1F', '#093270')],
  dch: [E(2008, 2012, '#1F3A68', '#C0C0C0', '#122544')],
  ktk: [E(2011, 2011, '#F26B21', '#5B2C83', '#B84C12')],
  pwi: [E(2011, 2013, '#2EA1DB', '#0A2340', '#1E7BAA', '#0A2340')],
  rps: [E(2016, 2017, '#5E2D79', '#E8478F', '#3E1C52')],
  gl: [E(2016, 2017, '#E85B24', '#F6A21A', '#B04315')],
};
export const eraFor = (team: string, year: number) => (kitEras[team] ?? []).find((e) => year >= e.from && year <= e.to) ?? kitEras[team]?.[0];
