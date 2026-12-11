# TRAUM Zirve 2026 · Kayıt Sistemi Kurulumu (Google Forms)

Toplam süre: yaklaşık 15 dakika. Bir kez yapılır.

## Ne kuruluyor?
3 ayrı form, 1 tablo (sekmeler: **Seminer**, **Rashid Atölyesi**, **Atölyeler**).

| | Seminer ve Panel | Dr. Tayyab Rashid Atölyesi | 11 Atölye |
|---|---|---|---|
| Ücret | Ücretsiz | Ücretli | Ücretli |
| Kontenjan (gizli) | Toplam 500 · öğrenci en fazla 200 | Toplam 300 · öğrenci en fazla 100 | Her atölye ayrı · dolan atölye listeden kalkar |
| Seçim | – | – | Aynı saatte oldukları için **yalnızca 1 atölye** |
| Kod | TRAUM-S-0001 | TRAUM-R-0001 | TRAUM-A-0001 |

Akış: Rashid atölyesi → 10-15 dk mola → 11 atölye aynı anda başlar. Bir kişi Rashid atölyesine **ve** 11'den birine kaydolabilir.

### Her formun yapısı (öğrenci / mezun dallanması)
1. **Bölüm 1:** Ad soyad, telefon, **Katılımcı türü** (Öğrenciyim / Mezunum)
2. **Bölüm 2 · Öğrenci bilgileri:** üniversite, bölüm, sınıf (1-4) + **Öğrenci belgesi yükleme** (elle eklenir)
3. **Bölüm 3 · Mezun bilgileri:** üniversite, bölüm, kurum/unvan + **Mezun belgesi yükleme** (elle eklenir)
4. **Bölüm 4:** (atölye seçimi) + ücretli formlarda **Dekont yükleme** (elle eklenir) + KVKK onayı

Öğrenci yalnızca Bölüm 2'yi, mezun yalnızca Bölüm 3'ü görür. **Herkes mutlaka bir belge yükler**; "mezunum" diyen öğrenci mezun belgesi yükleyemeyeceği için ya formu gönderemez ya da kontrolde reddedilir.

Diğer kurallar: onay/red e-postası, kontenjan ve mükerrer engeli her formda aynı çalışır (aynı e-postayla aynı forma ikinci başvuru → **Mükerrer**).

### Gizli kontenjan (öğrenci / uzman)
- Sayılar sitede ve formda **gösterilmez**; formda sadece "Kontenjanın dolması durumunda uzmanlara öncelik verilecektir" yazar.
- Öğrenci sınırı dolunca formdaki **"Öğrenciyim" seçeneği otomatik kalkar**, form yalnızca uzman/mezun kabul eder. Toplam limit dolunca form tamamen kapanır.
- Reddedilen başvurunun yeri boşalır, seçenek/form tekrar açılır.
- Aynı anda gelen son başvurular sınırı aşarsa otomatik **"Kontenjan Dolu"** olur ve kişiye e-posta gider.
- Anlık sayıları görmek için **`kontenjanDurumu`** fonksiyonunu çalıştırın.

### Otomatik belge kontrolü
Her başvuruda yüklenen dosya otomatik okunur ve tabloda **Otomatik Kontrol** ile **Barkod No** sütunlarına sonuç yazılır:
- ✅ Uygun görünüyor · ⚠️ Elle bakılmalı · ❌ Otomatik reddedildi (kişiye sebebiyle e-posta gider)
- Kontrol edilenler: e-Devlet belgesi mi, seçilen türle (öğrenci/mezun) belge türü uyuşuyor mu, bölüm Psikoloji/PDR/Tıp mı, ad soyad belgede geçiyor mu, **aynı belge veya dekont başka bir e-postayla daha önce yüklenmiş mi**.
- Kurulum: Apps Script'te solda **Hizmetler (+)** → **Drive API** → **Ekle**.
- Belge sorularında dosya türü **yalnızca PDF** olmalı (e-Devlet PDF verir; fotoğraf okunamaz).
- Otomatik kontrol barkodu e-Devlet'e sormaz; şüpheli/⚠️ satırlarda barkodu **turkiye.gov.tr/belge-dogrulama**'da doğrulayın. Onay kararı yine ekibindir.

## Hesap
Kurulum **traumzirve@gmail.com** hesabıyla yapılır.

## ⚠️ Günlük e-posta sınırı
Normal Gmail hesabı günde **en fazla 100 e-posta** gönderebilir. Bu yüzden yalnızca **onay (QR bilet)** ve **red** e-postaları gönderilir.
- Her onay/red sonrası tablonun sağ altında **"Bugün kalan e-posta hakkı: N"** yazar.
- Hak biterse sistem durumu otomatik olarak **Onay Bekliyor**'a geri alır ve uyarı gösterir; o kişileri ertesi gün onaylayın.
- Pratik kural: **günde en fazla ~90 kişi onaylayın.** 500 kişi ≈ 6 gün.

## Adımlar
0. **Eski 2 formlu kurulumu yaptıysanız:** Apps Script'te kodun tamamını yeni `Kod.gs` ile değiştirin → 💾 → **`sifirla`** çalıştırın (yeni Drive izni ister). Eski formlar ve tablo çöp kutusuna gider.
1. **https://script.google.com** → projeyi açın (yoksa **Yeni proje**), `Kod.gs`'nin **tamamını** yapıştırın.
2. **AYARLAR**'ı doldurun: kontenjanlar, Rashid ücreti, 11 atölyenin adları (belli değilse "Atölye 1…11" kalsın), atölye ücreti, **IBAN**, hesap sahibi. 💾
3. **`kurulum`** → **▶ Çalıştır** (izin ekranında Gelişmiş → projeye git → İzin ver).
4. Yürütme günlüğünde **3 form linki + 3 düzenleme linki + tablo linki** çıkar. Kaydedin.
5. Her formun **düzenleme** linkini açın ve **dosya yükleme** sorularını doğru bölüme ekleyin (Google bunu kodla eklemeye izin vermiyor). Ayar: PDF ve Görüntü · en fazla 1 dosya · 10 MB · **Zorunlu**.
   | Bölüm | Soru başlığı | Hangi formlar |
   |---|---|---|
   | Öğrenci bilgileri | `e-Devlet öğrenci belgesi` | 3'ü |
   | Mezun bilgileri | `e-Devlet mezun belgesi` | 3'ü |
   | Ödeme ve onay | `Banka dekontu` | Rashid + Atölyeler |
   - Soruyu eklemek için ilgili bölümün **son sorusuna** tıklayın, sonra **+**'ya basın; soru o bölümün içine eklenir.
   - Ekledikten sonra Bölüm 1'deki "Katılımcı türü" sorusunda ⋮ → **Yanıta göre bölüme git** ayarının bozulmadığını kontrol edin.
6. Her formu bir kez **öğrenci**, bir kez **mezun** seçerek deneyin → tabloya düştüğünü görün → Durum'u Onaylandı yapıp QR e-postasını görün → deneme satırlarını silin.
7. 3 viewform linkini siteye eklemek için gönderin (`script.js` → `SEMINER_FORM_URL`, `RASHID_FORM_URL`, `ATOLYE_FORM_URL`).
8. 11 atölyenin adları belli olunca: AYARLAR'da adları değiştirin **ve** Atölyeler formundaki "Atölye seçimi" seçeneklerini aynı adlarla güncelleyin (ilk kayıttan **önce** yapın).

## Ekip günlük olarak ne yapacak?
1. Kayıt tablosunda **Seminer**, **Rashid Atölyesi** ve **Atölyeler** sayfalarını açın. `Onay Bekliyor` satırlar yeni başvurulardır. (**Veri → Filtre oluştur** ile yalnızca bekleyenleri gösterebilirsiniz.)
2. Satırdaki dosya linkinden belgeyi açın. `Katılımcı türü` ile belge türünün uyuştuğunu (öğrenci → öğrenci belgesi, mezun → mezun belgesi), belgede **Psikoloji/PDR/Tıp** ve **öğrenci (her sınıf) veya mezun** yazdığını, adın formdaki adla aynı olduğunu kontrol edin. Şüpheli belgede barkodu **turkiye.gov.tr/belge-dogrulama** adresinden doğrulayın.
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
