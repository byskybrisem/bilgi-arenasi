# Beyan taslakları

Bunları App Store Connect'te sen onaylarsın; aşağısı oyunun içeriğine bakılarak hazırlanmış öneridir.

## Gizlilik
- Veri toplama: **Hayır, veri toplamıyoruz.** Oyunda sunucu, analiz, reklam SDK'sı ve hesap yok. Puanlar telefonda durur; oyuncu Game Center'a bağlanırsa puanı Apple'a gider.
- İzleme: yok, izin penceresi yok. Kamera, konum, bildirim, mikrofon izni istenmez.
- Gizlilik bildirimi (`app.json` içinde): UserDefaults CA92.1, dosya zamanı C617.1, sistem açılış süresi 35F9.1, disk alanı E174.1.
- Dışa aktarım: yalnız muaf şifreleme (`ITSAppUsesNonExemptEncryption = false`).

## Yaş derecelendirmesi
Şiddet, cinsellik, kumar, uyuşturucu, küfür, kullanıcı içeriği, mesajlaşma ve sınırsız web erişimi yok. Tarih ve edebiyat sorularında savaş ve cinayet romanı adları geçer, hiçbir sahne anlatılmaz. Bu yanıtlarla beklenen en düşük yaş 4+; kesin sonucu Apple'ın anketi verir.

## Üçüncü taraf
Expo ve React Native (MIT), Gabarito yazı tipi (SIL OFL 1.1), Natural Earth sınırları (kamu malı). 3B sahne, ikon ve simgeler bu proje için kodla üretildi (`tools/sahne`). Müzik ve ses yok.
