import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
/** Uygulamaya özgü çizgi simgeler (24'lük ızgara). */
const YOL: Record<string, string[]> = {
  genel: ['M12 3.5a6.2 6.2 0 0 0-3.6 11.2c.7.5 1.1 1.2 1.1 2v.3h5v-.3c0-.8.4-1.5 1.1-2A6.2 6.2 0 0 0 12 3.500Z', 'M9.800 20.500h4.400'],
  tarih: ['M4 20h16M5.500 20V10.500M10 20V10.500M14 20V10.500M18.500 20V10.500', 'M3.500 10.500 12 4.500l8.500 6Z'],
  cografya: ['M3.500 12h17M12 3.500c3 2.500 4 5.300 4 8.500s-1 6-4 8.500c-3-2.500-4-5.300-4-8.500s1-6 4-8.500Z'],
  bilim: ['M9.500 3.500h5M10.500 3.500v6L5 18.300A1.500 1.500 0 0 0 6.300 20.500h11.400a1.500 1.500 0 0 0 1.300-2.200L13.500 9.500v-6', 'M7.800 14.500h8.400'],
  spor: ['M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0ZM7.500 5.500H4.200c0 3 1.300 5 3.700 5.300M16.500 5.500h3.300c0 3-1.300 5-3.700 5.300M12 14v3.500M8.500 20.500h7M9.500 20.500c0-1.800 1-3 2.500-3s2.500 1.200 2.500 3'],
  edebiyat: ['M19.500 4c-7 .5-11.500 4.500-12.500 12M4.500 20.500c.8-2 1.600-3.300 2.500-4.500M7 16c5.500.5 9-1 10.500-4.500h-3M17.500 11.500C19 9 19.500 6.500 19.500 4'],
  sinema: ['M4 9.500h16v10.500H4ZM4 9.500l-.6-3.300L18.800 3.500l.6 3.200ZM8 8.800 10.500 5M13 7.900 15.500 4.100'],
  oyna: ['M8 5.500v13l11-6.500Z'],
  lig: ['M4.500 20.500v-7h4.500v7M9 20.500v-14h6v14M15 20.500v-10h4.500v10M3 20.500h18'],
  ben: ['M5 20.500c.6-4 3.300-6 7-6s6.400 2 7 6'],
  kapat: ['M6 6l12 12M18 6 6 18'],
  tik: ['M5 12.500l4.800 4.800L19 7.500'],
  yildiz: ['M12 3.800l2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8Z'],
  tekrar: ['M19 12a7 7 0 1 1-2.200-5.100M19.500 3.500v4.500H15'],
  geri: ['M14.500 5.500 8 12l6.500 6.500'],
  ileri: ['M9.500 5.500 16 12l-6.500 6.500'],
  damla: ['M12 3.200c3.700 4.300 6 7.300 6 10.600a6 6 0 0 1-12 0c0-3.300 2.300-6.300 6-10.600Z'],
  ayar: ['M4 7.500h9M17 7.500h3M4 16.500h3M11 16.500h9'],
  yarila: ['M12 3v18M5 8.500h3.500M5 15.500h3.500M15.500 8.500l3.500 0M15.500 15.500h3.500'],
  kitap: ['M12 6.500c-2-1.500-4.600-2-8-2v13.500c3.400 0 6 .5 8 2 2-1.500 4.600-2 8-2V4.500c-3.400 0-6 .5-8 2ZM12 6.500V20'],
  kilit: ['M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3'],
  saat: ['M12 7.500V12l3 2'],
};
export type SimgeAdi = keyof typeof YOL | string;
export const Simge = React.memo(function Simge({ ad, boy = 24, renk = '#fff', dolu, kalin = 1.9 }: { ad: SimgeAdi; boy?: number; renk?: string; dolu?: boolean; kalin?: number }) {
  const p = { stroke: renk, strokeWidth: kalin, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: dolu ? renk : 'none' };
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24" style={{ position: 'relative' }}>
      {ad === 'cografya' || ad === 'saat' ? <Circle cx={12} cy={12} r={8.500} {...p} fill="none" /> : null}
      {ad === 'ben' ? <Circle cx={12} cy={8} r={4} {...p} /> : null}
      {ad === 'ayar' ? <><Circle cx={15} cy={7.500} r={2} {...p} /><Circle cx={9} cy={16.500} r={2} {...p} /></> : null}
      {(YOL[ad] ?? []).map((d, i) => <Path key={i} d={d} {...p} />)}
    </Svg>
  );
});
