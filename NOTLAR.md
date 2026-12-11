# TRAUM Zirve 2026 · Nerede kaldık? (11 Aralık 2026)

## Tamamlananlar
- Site yayında: https://cihangirkaplan.github.io/psikoloji-semineri/
  - 3 sekme / 3 form: Seminer (ücretsiz), Dr. Tayyab Rashid Atölyesi (ücretli), Diğer Atölyeler (ücretli, yalnızca 1 seçilir)
  - Başlangıç saati 09:30, hero'da "Seminere Hemen Kayıt" düğmesi
  - Katılım: Psikoloji / PDR / Tıp · 1-4. sınıf öğrenciler + mezun/uzmanlar
- Google tarafı (traumzirve@gmail.com): sifirla + kurulum yapıldı, 3 yeni form + "TRAUM Zirve 2026 · Kayıtlar" tablosu
  - Yükleme soruları eklendi: "e-Devlet öğrenci belgesi", "e-Devlet mezun belgesi" (yalnızca PDF), "Banka dekontu"
  - Drive API (Hizmetler) eklendi, izin verildi
  - Otomatik belge kontrolü aktif (e-Devlet mi, tür, bölüm, isim, aynı belge/dekont tekrarı)
- GitHub: tüm geçmiş Cihangir Kaplan <cihangirk001@gmail.com> adına, claude/* dallar silindi

## Yapılacaklar
1. Apps Script'te kontenjan satırlarını düzelt (GitHub'da güncel, Apps Script'te eski):
   - 22. satır: `SEMINER_KONTENJAN: { toplam: 400, ogrenciMax: 200 },`
   - 24. satır: `RASHID_ATOLYE: { ..., toplam: 250, ogrenciMax: 75, ... },`
   - Açık soru: uzman sayısı da kesin 200 / 175 ile sınırlansın mı? (şu an öğrenci yeri boş kalırsa uzman alınabiliyor)
2. Arkadaşların test sonuçlarına bak (rastgele PDF → ❌ reddedildi mi, gerçek belge → ✅ mi)
3. Hocadan IBAN, hesap sahibi, ücretler → Kod.gs AYARLAR + formların açıklaması
4. Diğer atölyelerin adları / hocaları / kontenjanları (şimdilik "Atölye 1-11", 30'ar kişi)
5. Test satırlarını tablodan sil → linkleri paylaş
6. Kontrol ekibine tabloyu paylaş (Paylaş → kişi ekle, asla "bağlantıya sahip herkes" değil)
