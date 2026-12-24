import * as H from 'expo-haptics';
import { Platform } from 'react-native';
let acik = true;
export const titresimAyarla = (v: boolean) => { acik = v; };
const yap = (f: () => Promise<void>) => { if (acik && Platform.OS === 'ios') f().catch(() => {}); };
export const titresim = {
  dokun: () => yap(() => H.impactAsync(H.ImpactFeedbackStyle.Light)),
  dogru: () => yap(() => H.notificationAsync(H.NotificationFeedbackType.Success)),
  yanlis: () => yap(() => H.notificationAsync(H.NotificationFeedbackType.Error)),
  secim: () => yap(() => H.selectionAsync()),
};
