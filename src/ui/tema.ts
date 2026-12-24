import { Platform, type TextStyle } from 'react-native';
import type { Kategori, Zorluk } from '../core/types';
export const R = {
  zemin: '#070A16', derin: '#05070F', /** Koyu cam pano: arkadaki sahne belli belirsiz görünür, yazı hep okunur */ zemin2: '#0A0E1DE0', yuzey: '#161B2EE8', yuzey2: '#2B3046F2', cizgi: '#8D6D42', cam: '#FFD9A033',
  yazi: '#FFFaF2', soluk: '#CDD0DF', vurgu: '#FFB84F', vurguGolge: '#8A5312', koyu: '#201208',
  dogru: '#4FE8BC', dogruZemin: '#0D3B36F2', yanlis: '#FF8FA8', yanlisZemin: '#471626F2', dogruSu: '#0C7A68',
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
/** Doğrudan sahnenin üstünde duran yazılar için */
export const golge: TextStyle = { textShadowColor: '#000000E6', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 8 };
export const binlik = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const web = Platform.OS === 'web';
