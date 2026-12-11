# TRAUM Zirve 2026 · Kayıt Sistemi Kurulumu (Google Forms)

Toplam süre: yaklaşık 15 dakika. Bir kez yapılır.

## Ne kuruluyor?
| | Seminer ve Panel | Atölyeler |
|---|---|---|
| Ücret | Ücretsiz | Ücretli (IBAN'a havale) |
| Kontenjan | 400 (bekleyen + onaylı) · dolunca form **otomatik kapanır**, red olursa yeniden açılır | Her atölye ayrı · dolan atölye **listeden otomatik kalkar** |
| Yüklenen belge | e-Devlet öğrenci/mezun belgesi | Dekont + e-Devlet belgesi |
| Kayıt sonrası | "Başvurunuz alındı" e-postası | "Başvurunuz alındı" e-postası |
| Onay | Ekip belgeyi kontrol edip **Onaylandı** seçince **QR bilet** gider | Ekip ödeme ve belgeyi kontrol edip **Onaylandı** seçince **QR bilet** gider |
| Red | **Reddedildi** seçilince sebebiyle e-posta gider, yeri boşalır | Aynı |
| Mükerrer kayıt | Aynı e-postayla ikinci kayıt engellenir | Aynı atölyeye ikinci başvuru engellenir |

Bütün kayıtlar tek bir Google E-Tablosunda toplanır (**Seminer** ve **Atölye** sayfaları). **Dosya → İndir → Excel** ile Excel'e aktarılır.

## ⚠️ Hangi Google hesabıyla kurulmalı?
E-postalar bu hesaptan gönderilir. **Normal Gmail hesapları günde yalnızca 100 e-posta** gönderebilir; 400 kişilik seminer için bu yetmez.
- **Önerilen:** Üniversitenin Google Workspace hesabı (`@erbakan.edu.tr` Google hesabıysa) → günde 1.500 e-posta.
- Gmail kullanmak zorundaysanız: kotayı aşan günlerde e-postalar ertesi gün gönderilmez, elle gönderilmesi gerekir. `kalanMailKotasi` fonksiyonuyla kalan kotayı görebilirsiniz.

## Adımlar
1. Kurulumu yapacak hesapla **https://script.google.com** → **Yeni proje**.
2. Açılan editördeki her şeyi silin, `Kod.gs` dosyasının **tamamını** yapıştırın.
3. En üstteki **AYARLAR** bölümünü doldurun: kontenjanlar, atölye adları, ücret, **IBAN**, hesap sahibi, iletişim e-postası. 💾 Kaydedin.
4. Üstteki fonksiyon listesinden **`kurulum`** seçin → **▶ Çalıştır**.
   - "Yetkilendirme gerekli" çıkar → hesabınızı seçin → **Gelişmiş → (güvenli olmayan) projeye git → İzin ver**. Bu uyarı, kodu kendiniz yazdığınız için çıkar; normaldir.
5. Alttaki **Yürütme günlüğü**nde 4 link görünür: seminer formu, atölye formu, atölye formu düzenleme ve kayıt tablosu. Hepsini bir yere kaydedin.
6. **İki forma da dosya yükleme sorusu ekleyin** (Google bunu kodla eklemeye izin vermiyor):
   - **Seminer formu düzenleme** linkini açın → **+ Soru ekle** → türü **Dosya yükleme**.
     - Başlık: `e-Devlet öğrenci veya mezun belgesi`
     - Açıklama: `e-Devlet'ten alınmış, barkodlu, bölümünüzün ve sınıfınızın göründüğü belge.`
   - **Atölye formu düzenleme** linkini açın → **+ Soru ekle** → türü **Dosya yükleme**.
     - Başlık: `Dekont ve e-Devlet belgesi`
     - Açıklama: `Banka dekontu ile e-Devlet barkodlu öğrenci veya mezun belgesi.`
   - İkisinde de: Yalnızca belirli dosya türleri: **PDF** ve **Görüntü** · En fazla dosya: **2** · En büyük boyut: **10 MB** · **Zorunlu**: açık.
   - Not: Dosya yükleme sorusu olan formlarda katılımcının Google hesabıyla giriş yapması gerekir. Dosyalar kurulumu yapan hesabın Drive'ında bir klasöre kaydedilir.
7. İki formu da kendiniz bir kez doldurarak deneyin → e-postanın geldiğini ve tabloya düştüğünü görün → deneme satırlarını tablodan silin.
8. Seminer ve atölye form linklerini web sitesine eklemesi için gönderin (`script.js` içindeki `SEMINER_FORM_URL` ve `ATOLYE_FORM_URL`).

## Ekip günlük olarak ne yapacak?
1. Kayıt tablosunda **Seminer** ve **Atölye** sayfalarını açın. `Onay Bekliyor` satırlar yeni başvurulardır. (**Veri → Filtre oluştur** ile yalnızca bekleyenleri gösterebilirsiniz.)
2. Satırdaki dosya linkinden belgeyi açın. Belgede **Psikoloji/PDR** ve **3-4. sınıf veya mezun** yazdığını, adın formdaki adla aynı olduğunu kontrol edin. Şüpheli belgede barkodu **turkiye.gov.tr/belge-dogrulama** adresinden doğrulayın.
3. **Atölyede ayrıca** banka hesabından paranın gerçekten geldiğini kontrol edin (dekonta tek başına güvenmeyin).
4. Kontrol eden öğrenciler için: tabloyu ve formun dosya klasörünü onlarla paylaşın; iki kişi aynı satırı kontrol etmesin diye işi bölüşün (örn. bir kişi tek, bir kişi çift satırlar).
5. **Durum** sütununu seçin:
   - **Onaylandı** → katılımcıya QR'lı onay e-postası otomatik gider.
   - **Reddedildi** → önce **Not (red sebebi)** sütununa sebebi yazın, sonra Durum'u değiştirin; sebep e-postayla gider.
6. Reddedilen başvurunun yeri boşalır; dolmuş form/atölye tekrar açılır.

## Etkinlik günü
- Girişte katılımcının telefonundaki QR koddaki **kayıt kodunu** (örn. `TRAUM-S-0123`) tabloda **Ctrl+F** ile aratın.
- Tabloya bir **Katıldı** sütunu ekleyip işaretleyebilirsiniz.

## Güvenlik notları
- Kayıt tablosunu ve formları **yalnızca ekip üyeleriyle** paylaşın (Paylaş → kişi ekle). "Bağlantıya sahip herkes" yapmayın.
- QR koduna yalnızca kayıt kodu yazılır; kişisel bilgi dış servise gönderilmez.
- Etkinlikten sonra kişisel verileri ve dekontları KVKK gereği makul bir süre sonra silin.
