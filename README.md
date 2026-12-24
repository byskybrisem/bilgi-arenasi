# Şıpbil (çalışma adı: Bilgi Arenası)
iPhone için Türkçe, hızlı bilgi yarışması. Expo / React Native + TypeScript, dünya sıralaması için küçük bir GameKit (Swift) modülü.

- **Sorular:** `content/banka.tr.json`. Her sorunun cevabı, cevabı görmeyen ayrı bir denetimde kaynağından okunup eşleşti; kaynağı dosyada yazar. Özet `content/rapor.json`.
- **3B sahne:** `tools/sahne` içindeki kodla Blender/Cycles'ta çizilir (`cekim.py`, sonra `paketle.py`). Oyunda hazır ışık katmanları olarak durur.
- **Derleme:** `npm ci`, `npx expo prebuild -p ios`, `cd ios && pod install`, sonra Xcode'da `.xcworkspace`. Tarayıcı denemesi: `npm run web:derle`.
- **Testler:** `npm test` (kurallar), `tests/e2e` (WebKit'te ekranlar), `tests/maestro` (iOS simülatörü, GitHub Actions).
- **Sırlar:** depoda, iş akışında ve çıktılarda imza anahtarı ya da gizli değişken yoktur. `npm run sir` geçmişin tamamını tarar.
- **Mağaza hazırlığı:** `magaza/`. Hiçbir şey App Store'a yüklenmedi.

Kod ve içerik için kullanım izni verilmemiştir; tüm hakları saklıdır. Harita verisi Natural Earth (kamu malı), yazı tipi Gabarito (SIL OFL 1.1).
