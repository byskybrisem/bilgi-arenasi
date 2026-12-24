# Game Center kurulumu

**Durum: canlı değil.** Kod hazır; ligler App Store Connect'te açılana kadar oyun "Bu lig henüz açılmamış" der ve yerel puanı gösterir. Sahte oyuncu göstermez.

| Kimlik | Ad | Tür | Süre | En çok puan |
|---|---|---|---|---|
| `sipbil.gunluk` | Günün 10'u | Yinelenen | 1 gün | 3030 |
| `sipbil.haftalik` | Haftalık | Yinelenen | 7 gün | 15150 |
| `sipbil.tumzamanlar` | Tüm zamanlar | Klasik | yok | 75750 |
| `sipbil.hafta.genel` | Genel kültür | Yinelenen | 7 gün | 9090 |
| `sipbil.hafta.tarih` | Tarih | Yinelenen | 7 gün | 9090 |
| `sipbil.hafta.cografya` | Coğrafya | Yinelenen | 7 gün | 9090 |
| `sipbil.hafta.bilim` | Bilim | Yinelenen | 7 gün | 9090 |
| `sipbil.hafta.spor` | Spor | Yinelenen | 7 gün | 9090 |
| `sipbil.hafta.edebiyat` | Sanat | Yinelenen | 7 gün | 9090 |
| `sipbil.hafta.sinema` | Sinema | Yinelenen | 7 gün | 9090 |

Hepsinde: puan biçimi tam sayı, gönderim türü **en iyi puan**, sıra **yüksekten düşüğe**, puan aralığı 0 ile tablodaki değer. Günlük lig her gün 21.00 UTC'de (Türkiye'de gece yarısı), haftalıklar pazar 21.00 UTC'de (pazartesi 00.00) başlar.

## Kurallar
- Haftalık puan o haftanın en iyi 5 karışık turunun, kategori puanı en iyi 3 turun, tüm zamanlar en iyi 25 turun toplamıdır. Günlük puan o günün tek turudur.
- Eşit puan aynı sırayı paylaşır; önce ulaşan üstte gösterilir. Apple'ın kendi ekranında eşitlik düzeni Apple'a bağlıdır.
- Çevrimdışı oynanan tur telefonda bekler, bağlanınca bir kez gönderilir. Süresi geçmiş günün ya da haftanın puanı yeni döneme yazılmaz.
- Tek zorluk, rahat süre, tekrar turu, saati geri alınmış telefon ve o hafta çoğu görülmüş sorular sıralamaya girmez.

## Hile sınırı
Game Center puanı oyuncunun telefonundan gelir; sunucuda doğrulanmaz. Puan aralığı imkânsız puanı eler ama değiştirilmiş bir uygulamanın aralık içinde sahte puan göndermesini önlemez. Bu depo herkese açık olduğundan sorular ve cevaplar da okunabilir. Şüpheli puan App Store Connect'ten elle silinebilir. Kesin çözüm, turu sunucuda puanlamaktır; bu sürümde sunucu yok.
