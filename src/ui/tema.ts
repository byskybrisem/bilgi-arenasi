import { Platform, type TextStyle } from 'react-native';
import type { Kategori, Zorluk } from '../core/types';
export const R = {
  zemin: '#0B1030', derin: '#080C25', zemin2: "#141C4B", yuzey: '#1B2459', yuzey2: '#253073', cizgi: '#35428F',
  yazi: '#F5F6FF', soluk: '#B3BCEB', vurgu: '#FFB14A', vurguGolge: '#C9761A', koyu: '#1B1030',
  dogru: '#46E0B5', dogruZemin: '#0F3F4A', yanlis: '#FF86A8', yanlisZemin: '#4A1C48', dogruSu: '#0C7A68',
};
export const F = { orta: 'Gabarito_500Medium', yari: 'Gabarito_600SemiBold', kalin: 'Gabarito_700Bold', ekstra: 'Gabarito_800ExtraBold' };
export const KAT: Record<Kategori, { ad: string; kisa: string; renk: string; /** Su dolgusu: üstünde beyaz yazı en az 4,5:1 */ su: string }> = {
  genel: { ad: 'Genel kültür', kisa: 'Genel', renk: '#FFC46B', su: '#96600A' },
  tarih: { ad: 'Tarih', kisa: 'Tarih', renk: '#F79A74', su: '#A5472B' },
  cografya: { ad: 'Coğrafya', kisa: 'Coğrafya', renk: '#6ED69A', su: '#1B7A4E' },
  bilim: { ad: 'Bilim ve teknoloji', kisa: 'Bilim', renk: '#62CBFF', su: '#1668AE' },
  spor: { ad: 'Spor', kisa: 'Spor', renk: '#D7E36B', su: '#5F7510' },
  edebiyat: { ad: 'Sanat ve edebiyat', kisa: 'Sanat', renk: '#C0A6FF', su: '#6848CC' },
  sinema: { ad: 'Sinema ve müzik', kisa: 'Sinema', renk: '#FF94C2', su: '#B23878' },
};
export const ZOR: Record<Zorluk, string> = { 1: 'Kolay', 2: 'Orta', 3: 'Zor' };
export const rakam: TextStyle = { fontVariant: ['tabular-nums'] };
export const binlik = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const web = Platform.OS === 'web';
