/**
 * TRAUM Zirve 2026 · Kayıt Sistemi (Google Forms + E-Tablolar)
 *
 * Kurulum için KURULUM.md dosyasına bakın. Kısaca:
 *   1) script.google.com → Yeni proje → bu dosyanın tamamını yapıştırın
 *   2) Aşağıdaki AYARLAR bölümünü doldurun
 *   3) Üstten "kurulum" fonksiyonunu seçip ▶ Çalıştır'a basın, izinleri verin
 *   4) İki forma da dosya yükleme sorusunu elle ekleyin (Google buna kodla izin vermiyor)
 */

// ===================== AYARLAR =====================
const AYARLAR = {
  ETKINLIK: 'TRAUM Uluslararası Psikolojik Dayanıklılık Zirvesi',
  TARIH: '28 Aralık 2026',
  YER: 'Necmettin Erbakan Üniversitesi Ahmet Keleşoğlu Kütüphanesi, Konya',
  SITE: 'https://cihangirkaplan.github.io/psikoloji-semineri/',
  ILETISIM_EPOSTA: 'traumzirve@gmail.com',            // Katılımcıların soru soracağı e-posta (boş bırakılabilir)

  SEMINER_KONTENJAN: 400,

  ATOLYELER: [
    { ad: 'Atölye 1 · Dr. Tayyab Rashid', kontenjan: 30 },
    { ad: 'Atölye 2', kontenjan: 30 },
  ],
  ATOLYE_UCRET: '___ TL',          // Örn: '750 TL'
  IBAN: 'TR__ ____ ____ ____ ____ ____ __',
  HESAP_SAHIBI: '________________',
  ODEME_ACIKLAMASI: 'Açıklamaya: Ad Soyad + seçtiğiniz atölye',
};
// ===================================================

const DURUM = { BEKLIYOR: 'Onay Bekliyor', ONAY: 'Onaylandı', RED: 'Reddedildi', MUKERRER: 'Mükerrer' };
const EK_SUTUNLAR = ['Kayıt Kodu', 'Durum', 'Not (red sebebi)', 'E-posta Gönderildi'];
const props = PropertiesService.getScriptProperties();

/* ------------------------------------------------------------------ */
/* 1) KURULUM: formları, tabloları ve tetikleyicileri bir kez oluşturur */
/* ------------------------------------------------------------------ */
function kurulum() {
  if (props.getProperty('SEMINER_FORM')) {
    throw new Error('Kurulum zaten yapılmış. Linkleri görmek için "linkleriGoster" fonksiyonunu çalıştırın.');
  }

  // --- Seminer formu (ücretsiz) ---
  const sf = FormApp.create('TRAUM Zirve 2026 · Seminer ve Panel Kaydı (Ücretsiz)');
  sf.setDescription(
    AYARLAR.TARIH + ' · ' + AYARLAR.YER + '\n\n' +
    'Seminer ve panel ücretsizdir. Kontenjan: ' + AYARLAR.SEMINER_KONTENJAN + ' kişi.\n' +
    'Katılım yalnızca Psikoloji ve PDR bölümlerinin 3. ve 4. sınıf öğrencileri ile mezunlarına açıktır.\n\n' +
    'Lütfen e-Devlet barkodlu öğrenci veya mezun belgenizi yükleyin. Belgeniz kontrol edildikten sonra ' +
    'kaydınız kesinleşir ve size QR kodlu bilet e-postası gönderilir.');
  ortakSorular(sf);
  kvkk(sf);
  sf.setConfirmationMessage('Başvurunuz alındı! Belgeniz kontrol edildikten sonra QR biletiniz e-postanıza gönderilecek.');

  // --- Atölye formu (ücretli) ---
  const af = FormApp.create('TRAUM Zirve 2026 · Atölye Kaydı (Ücretli)');
  af.setDescription(
    AYARLAR.TARIH + ' · ' + AYARLAR.YER + '\n\n' +
    'Atölyeler ücretlidir ve seminerden bağımsızdır. Ücret: ' + AYARLAR.ATOLYE_UCRET + '\n\n' +
    'ÖDEME BİLGİLERİ\nIBAN: ' + AYARLAR.IBAN + '\nAlıcı: ' + AYARLAR.HESAP_SAHIBI + '\n' + AYARLAR.ODEME_ACIKLAMASI + '\n\n' +
    'Ödemeyi yaptıktan sonra bu formu doldurun. Banka dekontunuzu ve e-Devlet barkodlu öğrenci/mezun belgenizi yükleyin. ' +
    'Kaydınız, ödeme ve belge kontrolünden sonra kesinleşir ve size QR kodlu onay e-postası gönderilir.');
  ortakSorular(af);
  af.addMultipleChoiceItem().setTitle('Atölye seçimi')
    .setChoiceValues(AYARLAR.ATOLYELER.map(a => a.ad)).setRequired(true);
  kvkk(af);
  af.setConfirmationMessage('Başvurunuz alındı! Dekontunuz ve belgeniz kontrol edildikten sonra size e-posta ile dönüş yapılacak.');

  // --- Yanıt tabloları ---
  const ss = SpreadsheetApp.create('TRAUM Zirve 2026 · Kayıtlar');
  sf.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  af.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000);

  props.setProperties({
    SEMINER_FORM: sf.getId(), ATOLYE_FORM: af.getId(), TABLO: ss.getId(),
  });

  // Yanıt sayfalarını adlandır
  ss.getSheets().forEach(sh => {
    const url = sh.getFormUrl && sh.getFormUrl();
    if (!url) return;
    if (url.indexOf(sf.getId()) > -1) sh.setName('Seminer');
    if (url.indexOf(af.getId()) > -1) sh.setName('Atölye');
  });
  const bos = ss.getSheetByName('Sayfa1') || ss.getSheetByName('Sheet1');
  if (bos && ss.getSheets().length > 1) ss.deleteSheet(bos);

  // Tetikleyiciler
  ScriptApp.newTrigger('formGonderildi').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('tabloDuzenlendi').forSpreadsheet(ss).onEdit().create();

  linkleriGoster();
  Logger.log('ŞİMDİ: İki formu da açıp "Dosya yükleme" sorusunu ekleyin (KURULUM.md, adım 6).');
}

function ortakSorular(f) {
  f.setCollectEmail(true);
  f.setLimitOneResponsePerUser(false);
  f.addTextItem().setTitle('Ad Soyad').setRequired(true);
  f.addTextItem().setTitle('Telefon').setHelpText('05XX XXX XX XX').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[0-9 +()-]{10,20}$')
      .setHelpText('Lütfen geçerli bir telefon numarası girin.').build());
  f.addTextItem().setTitle('Üniversite').setRequired(true);
  f.addMultipleChoiceItem().setTitle('Bölüm')
    .setChoiceValues(['Psikoloji', 'Psikolojik Danışmanlık ve Rehberlik (PDR)']).setRequired(true);
  f.addMultipleChoiceItem().setTitle('Sınıf / Mezuniyet durumu')
    .setChoiceValues(['3. sınıf', '4. sınıf', 'Mezun']).setRequired(true);
}

function kvkk(f) {
  f.addCheckboxItem().setTitle('Onay')
    .setChoiceValues(['Kişisel verilerimin yalnızca bu etkinliğin kayıt ve organizasyonu amacıyla işlenmesini kabul ediyorum (KVKK).'])
    .setRequired(true);
}

function linkleriGoster() {
  const sf = FormApp.openById(props.getProperty('SEMINER_FORM'));
  const af = FormApp.openById(props.getProperty('ATOLYE_FORM'));
  Logger.log('SEMİNER FORMU (siteye bu link): ' + sf.getPublishedUrl());
  Logger.log('ATÖLYE FORMU  (siteye bu link): ' + af.getPublishedUrl());
  Logger.log('Seminer formu düzenleme: ' + sf.getEditUrl());
  Logger.log('Atölye formu düzenleme: ' + af.getEditUrl());
  Logger.log('KAYIT TABLOSU: ' + SpreadsheetApp.openById(props.getProperty('TABLO')).getUrl());
}

/* ------------------------------------------------------------------ */
/* 2) YENİ KAYIT GELDİĞİNDE                                            */
/* ------------------------------------------------------------------ */
function formGonderildi(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // Aynı anda gelen kayıtlar sırayla işlenir, kod çakışmaz
  try {
    const sh = e.range.getSheet();
    const ad = sh.getName();
    const kol = sutunlariHazirla(sh);
    const row = e.range.getRow();
    const v = n => String((e.namedValues[n] || [''])[0]).trim();
    const eposta = (v('E-posta Adresi') || v('Email Address') || v('E-posta')).toLowerCase();
    const kisi = { ad: v('Ad Soyad'), eposta: eposta, atolye: v('Atölye seçimi') };

    if (ad === 'Seminer') {
      if (mukerrerMi(sh, kol, row, eposta)) {
        sh.getRange(row, kol['Durum']).setValue(DURUM.MUKERRER);
        mailGonder(eposta, 'Zaten başvurdunuz', '<p>Bu e-posta adresiyle daha önce seminer başvurusu yapılmış. İlk başvurunuz geçerlidir.</p>');
        return;
      }
      const kod = kodUret('S');
      sh.getRange(row, kol['Kayıt Kodu'], 1, 2).setValues([[kod, DURUM.BEKLIYOR]]);
      mailGonder(eposta, 'Seminer başvurunuz alındı · ' + kod,
        '<p>Merhaba ' + esc(kisi.ad) + ',</p><p>Seminer ve panel başvurunuz alındı. Başvuru kodunuz: <b>' + kod + '</b></p>' +
        '<p>Belgeniz ekibimiz tarafından kontrol edildikten sonra kaydınız kesinleşecek ve size QR kodlu bilet gönderilecektir.</p>');
      seminerKontenjaniniGuncelle();
    }

    if (ad === 'Atölye') {
      if (mukerrerMi(sh, kol, row, eposta, kisi.atolye)) {
        sh.getRange(row, kol['Durum']).setValue(DURUM.MUKERRER);
        mailGonder(eposta, 'Bu atölyeye zaten başvurdunuz',
          '<p><b>' + kisi.atolye + '</b> için bu e-posta adresiyle daha önce başvuru yapılmış. İlk başvurunuz değerlendirilecektir.</p>');
        return;
      }
      const kod = kodUret('A');
      sh.getRange(row, kol['Kayıt Kodu'], 1, 2).setValues([[kod, DURUM.BEKLIYOR]]);
      mailGonder(eposta, 'Atölye başvurunuz alındı · ' + kod,
        '<p>Merhaba ' + esc(kisi.ad) + ',</p><p><b>' + esc(kisi.atolye) + '</b> başvurunuz alındı. Başvuru kodunuz: <b>' + kod + '</b></p>' +
        '<p>Dekontunuz ve belgeniz organizasyon ekibimiz tarafından kontrol edildikten sonra kaydınız kesinleşecek ve size QR kodlu onay e-postası gönderilecektir.</p>');
      atolyeKontenjanlariniGuncelle();
    }
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* 3) EKİP "Durum" SÜTUNUNU DEĞİŞTİRDİĞİNDE (dekont onayı / reddi)     */
/* ------------------------------------------------------------------ */
function tabloDuzenlendi(e) {
  const sh = e.range.getSheet();
  const sayfa = sh.getName();
  if ((sayfa !== 'Atölye' && sayfa !== 'Seminer') || e.range.getRow() < 2) return;
  const kol = sutunlariHazirla(sh);
  if (e.range.getColumn() !== kol['Durum'] || e.range.getNumRows() !== 1) return;

  const row = e.range.getRow();
  const yeni = String(e.value || '');
  const basliklar = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const satir = sh.getRange(row, 1, 1, sh.getLastColumn()).getValues()[0];
  const al = n => { const i = basliklar.indexOf(n); return i < 0 ? '' : String(satir[i]).trim(); };
  const eposta = (al('E-posta Adresi') || al('Email Address') || al('E-posta')).toLowerCase();
  const etkinlik = sayfa === 'Seminer' ? 'Seminer ve Panel' : al('Atölye seçimi');
  const kisi = { ad: al('Ad Soyad'), atolye: etkinlik };
  const kod = al('Kayıt Kodu');

  if (yeni === DURUM.ONAY) {
    mailGonder(eposta, sayfa + ' kaydınız onaylandı · ' + kod, biletHtml(kisi, kod, etkinlik));
    sh.getRange(row, kol['E-posta Gönderildi']).setValue(new Date());
  } else if (yeni === DURUM.RED) {
    const not = al('Not (red sebebi)') || (sayfa === 'Seminer' ? 'Belge kontrolünde bir sorun tespit edildi.' : 'Ödeme veya belge kontrolünde bir sorun tespit edildi.');
    mailGonder(eposta, sayfa + ' başvurunuz hakkında · ' + kod,
      '<p>Merhaba ' + esc(kisi.ad) + ',</p><p><b>' + esc(kisi.atolye) + '</b> başvurunuz onaylanamadı.</p>' +
      '<p><b>Sebep:</b> ' + esc(not) + '</p><p>Eksikliği giderip formu yeniden doldurabilirsiniz.</p>');
    sh.getRange(row, kol['E-posta Gönderildi']).setValue(new Date());
  }
  if (sayfa === 'Seminer') seminerKontenjaniniGuncelle(); else atolyeKontenjanlariniGuncelle();
}

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                          */
/* ------------------------------------------------------------------ */
function sutunlariHazirla(sh) {
  const bas = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
  EK_SUTUNLAR.forEach(n => {
    if (bas.indexOf(n) < 0) { sh.getRange(1, bas.length + 1).setValue(n).setFontWeight('bold'); bas.push(n); }
  });
  const kol = {};
  bas.forEach((n, i) => kol[n] = i + 1);
  {
    const kural = SpreadsheetApp.newDataValidation()
      .requireValueInList([DURUM.BEKLIYOR, DURUM.ONAY, DURUM.RED, DURUM.MUKERRER], true).build();
    sh.getRange(2, kol['Durum'], sh.getMaxRows() - 1, 1).setDataValidation(kural);
  }
  sh.setFrozenRows(1);
  return kol;
}

function satirlar(sh) {
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues();
}

function mukerrerMi(sh, kol, row, eposta, atolye) {
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const iE = ['E-posta Adresi', 'Email Address', 'E-posta'].map(n => bas.indexOf(n)).find(i => i >= 0);
  const iA = bas.indexOf('Atölye seçimi');
  return satirlar(sh).some((r, i) => i + 2 !== row &&
    String(r[iE]).trim().toLowerCase() === eposta &&
    (!atolye || String(r[iA]) === atolye) &&
    [DURUM.RED, DURUM.MUKERRER].indexOf(String(r[kol['Durum'] - 1])) < 0);
}

function gecerliSayisi(sh, kol, atolye) {
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const iA = bas.indexOf('Atölye seçimi');
  return satirlar(sh).filter(r =>
    [DURUM.RED, DURUM.MUKERRER].indexOf(String(r[kol['Durum'] - 1])) < 0 &&
    (!atolye || String(r[iA]) === atolye)).length;
}

function seminerKontenjaniniGuncelle() {
  const sh = SpreadsheetApp.openById(props.getProperty('TABLO')).getSheetByName('Seminer');
  const kol = sutunlariHazirla(sh);
  const f = FormApp.openById(props.getProperty('SEMINER_FORM'));
  // Bekleyen + onaylanan başvurular kontenjandan düşer; reddedilenlerin yeri boşalır
  if (gecerliSayisi(sh, kol) >= AYARLAR.SEMINER_KONTENJAN) {
    f.setAcceptingResponses(false)
     .setCustomClosedFormMessage('Seminer kontenjanı (' + AYARLAR.SEMINER_KONTENJAN + ' kişi) dolmuştur. İlginiz için teşekkür ederiz.');
  } else {
    f.setAcceptingResponses(true);
  }
}

function atolyeKontenjanlariniGuncelle() {
  const sh = SpreadsheetApp.openById(props.getProperty('TABLO')).getSheetByName('Atölye');
  const kol = sutunlariHazirla(sh);
  const f = FormApp.openById(props.getProperty('ATOLYE_FORM'));
  const soru = f.getItems(FormApp.ItemType.MULTIPLE_CHOICE)
    .find(it => it.getTitle() === 'Atölye seçimi').asMultipleChoiceItem();
  const acik = AYARLAR.ATOLYELER.filter(a => gecerliSayisi(sh, kol, a.ad) < a.kontenjan).map(a => a.ad);
  if (acik.length === 0) {
    f.setAcceptingResponses(false).setCustomClosedFormMessage('Tüm atölyelerin kontenjanı dolmuştur. İlginiz için teşekkür ederiz.');
  } else {
    soru.setChoiceValues(acik);
    f.setAcceptingResponses(true);
  }
}

function kodUret(tur) {
  const anahtar = 'SAYAC_' + tur;
  const n = Number(props.getProperty(anahtar) || 0) + 1;
  props.setProperty(anahtar, String(n));
  return 'TRAUM-' + tur + '-' + ('000' + n).slice(-4);
}

function biletHtml(kisi, kod, etkinlik) {
  // QR yalnızca kayıt kodunu içerir; kişisel bilgi QR servisine gönderilmez
  const qr = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=' + encodeURIComponent(kod);
  return '<div style="font-family:Arial,sans-serif;max-width:520px;border:1px solid #dbe3f1;border-radius:14px;overflow:hidden">' +
    '<div style="background:#1f3b73;color:#fff;padding:20px"><div style="font-size:22px;font-weight:bold">TRAUM Zirve 2026</div>' +
    '<div style="color:#f2a541">' + esc(etkinlik) + '</div></div>' +
    '<div style="padding:20px"><p>Merhaba <b>' + esc(kisi.ad) + '</b>,</p><p>Kaydınız onaylandı. Etkinlik girişinde bu QR kodu ve öğrenci kartınızı / e-Devlet belgenizi gösteriniz.</p>' +
    '<div style="text-align:center;margin:18px 0"><img src="' + qr + '" width="220" height="220" alt="QR"><div style="font-size:20px;font-weight:bold;letter-spacing:2px">' + kod + '</div></div>' +
    '<p>📅 ' + AYARLAR.TARIH + '<br>📍 ' + AYARLAR.YER + '</p>' +
    '<p style="font-size:13px;color:#5b6478">Ayrıntılar: <a href="' + AYARLAR.SITE + '">' + AYARLAR.SITE + '</a></p></div></div>';
}

function mailGonder(alici, konu, html) {
  if (!alici || alici.indexOf('@') < 0) return;
  const secenek = { htmlBody: html, name: 'TRAUM Zirve 2026' };
  if (AYARLAR.ILETISIM_EPOSTA) secenek.replyTo = AYARLAR.ILETISIM_EPOSTA;
  MailApp.sendEmail(alici, konu + ' · ' + AYARLAR.ETKINLIK, 'Bu e-postayı görüntülemek için HTML destekleyen bir e-posta uygulaması kullanın.', secenek);
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Günlük e-posta kotasını görmek için çalıştırın */
function kalanMailKotasi() { Logger.log('Bugün gönderilebilecek e-posta: ' + MailApp.getRemainingDailyQuota()); }
