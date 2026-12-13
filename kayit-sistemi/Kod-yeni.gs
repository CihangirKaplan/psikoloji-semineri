/**
 * TRAUM Zirve 2026 · Kayıt Sistemi (Google Forms + E-Tablolar)
 *
 * SÜRÜM NOTU (Kod-yeni.gs): Kod.gs'ye şunlar eklendi: A3 (kısa kilit + temizlik tetikleyicisi),
 * A4 (gece yedeği + sifirla koruması). Önce ayrı bir TEST projesinde deneyin.
 *
 * Kurulum için KURULUM.md dosyasına bakın. Kısaca:
 *   1) script.google.com → Yeni proje → bu dosyanın tamamını yapıştırın
 *   2) Aşağıdaki AYARLAR bölümünü doldurun
 *   3) Üstten "kurulum" fonksiyonunu seçip ▶ Çalıştır'a basın, izinleri verin
 *   4) Üç formun ilgili bölümlerine dosya yükleme sorularını elle ekleyin (Google buna kodla izin vermiyor)
 *   Eski (2 formlu) kurulum varsa ÖNCE "sifirla" fonksiyonunu çalıştırın.
 */

// ===================== AYARLAR =====================
const AYARLAR = {
  ETKINLIK: 'TRAUM Uluslararası Psikolojik Dayanıklılık Zirvesi',
  TARIH: '28 Aralık 2026',
  YER: 'Necmettin Erbakan Üniversitesi Ahmet Keleşoğlu Kütüphanesi, Konya',
  SITE: 'https://cihangirkaplan.github.io/psikoloji-semineri/',
  ILETISIM_EPOSTA: 'traumzirve@gmail.com',

  // GİZLİ LİMİTLER: sitede ve formda sayı GÖSTERİLMEZ.
  // toplam = form bu sayıya ulaşınca kapanır · ogrenciMax = öğrenci sınırı (dolunca form yalnızca uzman/mezun kabul eder)
  SEMINER_KONTENJAN: { toplam: 400, ogrenciMax: 200 },

  RASHID_ATOLYE: { ad: 'Dr. Tayyab Rashid Atölyesi', toplam: 250, ogrenciMax: 75, ucret: '___ TL' },

  // Rashid atölyesinden sonra 10-15 dk mola, ardından bu 11 atölye AYNI ANDA başlar.
  // Bu yüzden bir kişi bunlardan yalnızca BİRİNİ seçebilir. Hocalar belli olunca adları güncelleyin.
  ATOLYELER: [
    { ad: 'Atölye 1', kontenjan: 30 }, { ad: 'Atölye 2', kontenjan: 30 }, { ad: 'Atölye 3', kontenjan: 30 },
    { ad: 'Atölye 4', kontenjan: 30 }, { ad: 'Atölye 5', kontenjan: 30 }, { ad: 'Atölye 6', kontenjan: 30 },
    { ad: 'Atölye 7', kontenjan: 30 }, { ad: 'Atölye 8', kontenjan: 30 }, { ad: 'Atölye 9', kontenjan: 30 },
    { ad: 'Atölye 10', kontenjan: 30 }, { ad: 'Atölye 11', kontenjan: 30 },
  ],
  ATOLYE_UCRET: '___ TL',

  IBAN: 'TR__ ____ ____ ____ ____ ____ __',
  HESAP_SAHIBI: '________________',

  // OTOMATİK BELGE KONTROLÜ: yüklenen PDF okunur; e-Devlet belgesi mi, isim tutuyor mu, bölüm uygun mu,
  // aynı belge/dekont başkası tarafından kullanılmış mı bakılır. true = açıkça uygunsuz başvuru otomatik reddedilir.
  // false = sadece "Otomatik Kontrol" sütununa uyarı yazılır, karar ekibindir.
  OTOMATIK_RED: false,

  // YEDEK: her gece tablonun kopyası + CSV, bu klasöre kaydedilir; YEDEK_GUN günden eski yedekler çöpe gider.
  YEDEK_KLASOR: 'TRAUM Zirve · Yedekler',
  YEDEK_GUN: 20,
};
// ===================================================

const DURUM = { BEKLIYOR: 'Onay Bekliyor', ONAY: 'Onaylandı', RED: 'Reddedildi', MUKERRER: 'Mükerrer', DOLU: 'Kontenjan Dolu' };
const GECERSIZ = [DURUM.RED, DURUM.MUKERRER, DURUM.DOLU]; // kontenjandan sayılmayanlar
const TUR = 'Katılımcı türü';
const OGR_SECENEK = 'Öğrenciyim (Psikoloji / PDR / Tıp öğrencisi)';
const MEZ_SECENEK = 'Uzman / Mezunum (psikolog, PDR uzmanı, hekim, Psikoloji / PDR / Tıp mezunu)';
const ONCELIK_NOTU = 'ÖNEMLİ: Kontenjanın dolması durumunda uzmanlara öncelik verilecektir.';
const EK_SUTUNLAR = ['Kayıt Kodu', 'Durum', 'Not (red sebebi)', 'E-posta Gönderildi', 'Otomatik Kontrol', 'Barkod No', 'Hata'];
// Formdaki dosya yükleme sorularının BAŞLIKLARI (formda tam olarak böyle yazmalı)
const SORU = { OGR_BELGE: 'e-Devlet öğrenci belgesi', MEZ_BELGE: 'e-Devlet mezun belgesi', DEKONT: 'Banka dekontu' };
const SECIM = 'Atölye seçimi';
const props = PropertiesService.getScriptProperties();

// Üç form: sayfa adı = yanıt tablosundaki sekme adı
const FORMLAR = {
  SEMINER: { sayfa: 'Seminer', kod: 'S', ucretli: false, etkinlik: 'Seminer ve Panel' },
  RASHID:  { sayfa: 'Rashid Atölyesi', kod: 'R', ucretli: true, etkinlik: 'Dr. Tayyab Rashid Atölyesi' },
  ATOLYE:  { sayfa: 'Atölyeler', kod: 'A', ucretli: true, etkinlik: null },
};
const formBul = sayfa => Object.keys(FORMLAR).find(k => FORMLAR[k].sayfa === sayfa);

/* ------------------------------------------------------------------ */
/* 0) SIFIRLA: eski kurulumu (2 formlu sürüm) kaldırır                  */
/*    Eski formlar ve tablo çöp kutusuna gider (30 gün geri alınabilir) */
/* ------------------------------------------------------------------ */
function sifirla() {
  if (props.getProperty('CANLI') === '1') {
    throw new Error('Sistem CANLI işaretli; sifirla çalışmaz. Gerçekten sıfırlamak için önce "canliIsaretiKaldir" çalıştırın.');
  }
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ['SEMINER_FORM', 'ATOLYE_FORM', 'RASHID_FORM', 'TABLO'].forEach(k => {
    const id = props.getProperty(k);
    if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (err) { Logger.log(k + ': ' + err); } }
  });
  props.deleteAllProperties();
  Logger.log('Sıfırlandı. Şimdi "kurulum" fonksiyonunu çalıştırın.');
}

/* ------------------------------------------------------------------ */
/* 1) KURULUM: 3 formu, tabloyu ve tetikleyicileri bir kez oluşturur   */
/* ------------------------------------------------------------------ */
function kurulum() {
  if (props.getProperty('TABLO')) {
    throw new Error('Kurulum zaten yapılmış. Linkler için "linkleriGoster", baştan kurmak için önce "sifirla" çalıştırın.');
  }
  const odeme = ucret => 'ÜCRET: ' + ucret + '\nIBAN: ' + AYARLAR.IBAN + '\nAlıcı: ' + AYARLAR.HESAP_SAHIBI +
    '\nAçıklamaya: Ad Soyad + atölye adı\n\nÖdemeyi yaptıktan sonra formu doldurun ve dekontu yükleyin.';
  const ortakAciklama = AYARLAR.TARIH + ' · ' + AYARLAR.YER + '\n\n' +
    'Katılım Psikoloji, PDR ve Tıp bölümlerinin tüm sınıflardaki (1-4) öğrencileri ile mezunlarına açıktır.\n' +
    'Öğrenciler e-Devlet barkodlu ÖĞRENCİ BELGESİ, mezunlar e-Devlet barkodlu MEZUN BELGESİ yükler. ' +
    'Belgeler tek tek kontrol edilir; uygun olmayan başvurular reddedilir.\n\n';

  const sf = formOlustur('TRAUM Zirve 2026 · Seminer ve Panel Kaydı (Ücretsiz)',
    ortakAciklama + 'Seminer ücretsizdir.\n\n' + ONCELIK_NOTU, null, false);

  const rf = formOlustur('TRAUM Zirve 2026 · Dr. Tayyab Rashid Atölyesi Kaydı (Ücretli)',
    ortakAciklama + ONCELIK_NOTU + '\n\n' + odeme(AYARLAR.RASHID_ATOLYE.ucret), null, true);

  const af = formOlustur('TRAUM Zirve 2026 · Atölye Kaydı (Ücretli)',
    ortakAciklama + 'Bu 11 atölye Dr. Rashid atölyesinden sonra AYNI SAATTE başlar; yalnızca BİR atölye seçebilirsiniz. ' +
    'Dolan atölyeler listeden otomatik kalkar.\n\n' + odeme(AYARLAR.ATOLYE_UCRET), AYARLAR.ATOLYELER.map(a => a.ad), true);

  const ss = SpreadsheetApp.create('TRAUM Zirve 2026 · Kayıtlar');
  [sf, rf, af].forEach(f => f.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId()));
  SpreadsheetApp.flush();
  Utilities.sleep(4000);
  props.setProperties({ SEMINER_FORM: sf.getId(), RASHID_FORM: rf.getId(), ATOLYE_FORM: af.getId(), TABLO: ss.getId() });

  ss.getSheets().forEach(sh => {
    const url = sh.getFormUrl && sh.getFormUrl();
    if (!url) return;
    if (url.indexOf(sf.getId()) > -1) sh.setName(FORMLAR.SEMINER.sayfa);
    if (url.indexOf(rf.getId()) > -1) sh.setName(FORMLAR.RASHID.sayfa);
    if (url.indexOf(af.getId()) > -1) sh.setName(FORMLAR.ATOLYE.sayfa);
  });
  const bos = ss.getSheetByName('Sayfa1') || ss.getSheetByName('Sheet1');
  if (bos && ss.getSheets().length > 1) ss.deleteSheet(bos);

  ScriptApp.newTrigger('formGonderildi').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('tabloDuzenlendi').forSpreadsheet(ss).onEdit().create();
  tetikleyiciKur();

  linkleriGoster();
  Logger.log('ŞİMDİ: Her formda dosya yükleme sorularını elle ekleyin (KURULUM.md, adım 6).');
}

/**
 * Form yapısı (dallanmalı):
 *   Bölüm 1  Kişisel bilgiler + "Katılımcı türü"  ──► Öğrenci ise Bölüm 2, Mezun ise Bölüm 3
 *   Bölüm 2  Öğrenci bilgileri  (+ elle: Öğrenci belgesi yükleme)  ──► Bölüm 4
 *   Bölüm 3  Mezun bilgileri    (+ elle: Mezun belgesi yükleme)    ──► Bölüm 4
 *   Bölüm 4  (Atölye seçimi) + (elle: Dekont yükleme) + KVKK onayı
 */
function formOlustur(baslik, aciklama, secenekler, ucretli) {
  const f = FormApp.create(baslik);
  f.setDescription(aciklama);
  f.setCollectEmail(true);
  f.setLimitOneResponsePerUser(false);

  f.addTextItem().setTitle('Ad Soyad').setRequired(true);
  f.addTextItem().setTitle('Telefon').setHelpText('05XX XXX XX XX').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[0-9 +()-]{10,20}$')
      .setHelpText('Lütfen geçerli bir telefon numarası girin.').build());
  const tur = f.addMultipleChoiceItem().setTitle(TUR).setRequired(true)
    .setHelpText('Öğrenciyseniz öğrenci belgesi, mezunsanız mezun belgesi istenecek. Yanlış seçim yapılan başvurular reddedilir.');

  const ogr = f.addPageBreakItem().setTitle('Öğrenci bilgileri')
    .setHelpText('e-Devlet → "Öğrenci Belgesi Sorgulama" üzerinden barkodlu belgenizi indirip bu bölüme yükleyin.');
  f.addTextItem().setTitle('Üniversite').setRequired(true);
  f.addMultipleChoiceItem().setTitle('Bölüm')
    .setChoiceValues(['Psikoloji', 'Psikolojik Danışmanlık ve Rehberlik (PDR)', 'Tıp']).setRequired(true);
  f.addMultipleChoiceItem().setTitle('Sınıf').setChoiceValues(['1. sınıf', '2. sınıf', '3. sınıf', '4. sınıf']).setRequired(true);

  const mez = f.addPageBreakItem().setTitle('Mezun bilgileri')
    .setHelpText('e-Devlet → "Mezun Belgesi Sorgulama" üzerinden barkodlu belgenizi indirip bu bölüme yükleyin. ' +
      'Mezun belgesi olmayan başvurular kabul edilmez.');
  f.addTextItem().setTitle('Mezun olunan üniversite').setRequired(true);
  f.addMultipleChoiceItem().setTitle('Mezun olunan bölüm')
    .setChoiceValues(['Psikoloji', 'Psikolojik Danışmanlık ve Rehberlik (PDR)', 'Tıp']).setRequired(true);
  f.addTextItem().setTitle('Çalıştığınız kurum ve unvanınız').setHelpText('Örn: X Hastanesi, Psikolog (çalışmıyorsanız "-")').setRequired(true);

  const son = f.addPageBreakItem().setTitle(ucretli ? 'Ödeme ve onay' : 'Onay');
  if (secenekler) f.addMultipleChoiceItem().setTitle(SECIM).setChoiceValues(secenekler).setRequired(true);
  kvkk(f);

  tur.setChoices([
    tur.createChoice(OGR_SECENEK, ogr),
    tur.createChoice(MEZ_SECENEK, mez),
  ]);
  mez.setGoToPage(son); // Öğrenci bölümü bitince mezun bölümünü atla

  f.setConfirmationMessage('Başvurunuz alındı! Belgeleriniz kontrol edildikten sonra sonucu e-postanıza göndereceğiz.');
  return f;
}

function kvkk(f) {
  f.addCheckboxItem().setTitle('Onay')
    .setChoiceValues(['Bilgilerimin ve belgelerimin doğru olduğunu, kişisel verilerimin yalnızca bu etkinliğin kayıt ve organizasyonu amacıyla işlenmesini kabul ediyorum (KVKK).'])
    .setRequired(true);
}

function linkleriGoster() {
  [['SEMİNER', 'SEMINER_FORM'], ['RASHID ATÖLYESİ', 'RASHID_FORM'], ['ATÖLYELER', 'ATOLYE_FORM']].forEach(([ad, k]) => {
    const f = FormApp.openById(props.getProperty(k));
    Logger.log(ad + ' FORMU (siteye bu link): ' + f.getPublishedUrl());
    Logger.log(ad + ' düzenleme: ' + f.getEditUrl());
  });
  Logger.log('KAYIT TABLOSU: ' + SpreadsheetApp.openById(props.getProperty('TABLO')).getUrl());
}

/* ------------------------------------------------------------------ */
/* 2) YENİ KAYIT GELDİĞİNDE                                            */
/* ------------------------------------------------------------------ */
function formGonderildi(e) {
  const sh = e.range.getSheet();
  const v = n => String((e.namedValues[n] || [''])[0]).trim();
  kayitIsle(sh, e.range.getRow(), v, false);
}

/**
 * Yeni bir başvuruyu işler: mükerrer / kontenjan kontrolü, kayıt kodu, durum.
 * KİLİT yalnızca bu kısa kısmı kapsar. E-posta, form güncelleme ve belge okuma kilit DIŞINDA yapılır.
 * Satır zaten işlendiyse (temizlik tetikleyicisi ile çakışma) hiçbir şey yapmaz.
 * sessiz = true ise form güncellemesini çağıran yapar (temizlik toplu yapar).
 */
function kayitIsle(sh, row, v, sessiz) {
  const k = formBul(sh.getName());
  if (!k) return;
  const eposta = (v('E-posta Adresi') || v('Email Address') || v('E-posta')).toLowerCase();
  const sonra = []; // kilit bırakıldıktan sonra yapılacak yavaş işler
  let kontrol = null;

  const lock = LockService.getScriptLock();
  try { lock.waitLock(60000); }
  catch (err) { Logger.log('Kilit alınamadı; satır ' + row + ' temizlik tetikleyicisi tarafından tamamlanacak.'); return; }
  try {
    const kol = sutunlariHazirla(sh);
    // Başka bir çalışma bu satırı zaten işlediyse çık
    if (sh.getRange(row, kol['Kayıt Kodu']).getValue() || sh.getRange(row, kol['Durum']).getValue()) return;

    if (mukerrerMi(sh, kol, row, eposta)) {
      sh.getRange(row, kol['Durum']).setValue(DURUM.MUKERRER);
      sonra.push(() => mailGonder(eposta, 'Zaten başvurdunuz',
        '<p>Bu e-posta adresiyle <b>' + esc(FORMLAR[k].etkinlik || 'atölyeler') + '</b> için daha önce başvuru yapılmış. İlk başvurunuz değerlendirilecektir.</p>' +
        (k === 'ATOLYE' ? '<p>Atölyeler aynı saatte olduğu için yalnızca bir atölyeye kaydolabilirsiniz.</p>' : '')));
    } else {
      // Gizli limit kontrolü (form kapanmadan aynı anda gelen başvurular için son güvenlik)
      const lim = limitAl(k);
      let dolu = false, ogr = false;
      let atolyeDoluMu = false;
      if (lim) {
        ogr = ogrenciMi(v(TUR));
        const say = sayilar(sh, kol, row);
        dolu = say.toplam >= lim.toplam || (ogr && say.ogrenci >= lim.ogrenciMax);
      } else if (k === 'ATOLYE') {
        // Atölye bazında son güvenlik: seçilen atölyenin kontenjanı dolduysa bu başvuru "Kontenjan Dolu" olur
        const a = AYARLAR.ATOLYELER.find(x => x.ad === v(SECIM));
        if (a && atolyeSayisi(sh, kol, a.ad, row) >= a.kontenjan) { dolu = true; atolyeDoluMu = true; }
      }
      if (dolu) {
        sh.getRange(row, kol['Durum']).setValue(DURUM.DOLU);
        if (atolyeDoluMu) {
          // Atölye doluluğunda e-posta GÖNDERİLMEZ; ekip kişiye elle haber verir
          sh.getRange(row, kol['Not (red sebebi)']).setValue('Atölye kontenjanı doldu: ' + v(SECIM));
        } else {
          sonra.push(() => mailGonder(eposta, 'Kontenjan dolu',
            '<p>' + esc(FORMLAR[k].etkinlik) + ' için ' + (ogr ? 'öğrenci ' : '') + 'kontenjanı dolmuştur. Başvurunuz için teşekkür ederiz.</p>'));
        }
        if (!sessiz) sonra.push(() => kontenjanGuncelle(k));
      } else {
        sh.getRange(row, kol['Kayıt Kodu'], 1, 2).setValues([[kodUret(FORMLAR[k].kod), DURUM.BEKLIYOR]]);
        if (!sessiz) sonra.push(() => kontenjanGuncelle(k));
        kontrol = { sh: sh, row: row, k: k, v: v, eposta: eposta };
      }
    }
  } finally {
    lock.releaseLock();
  }
  // Yavaş işler kilit dışında; biri hata verirse diğerleri yine de çalışır
  sonra.forEach(f => { try { f(); } catch (err) { Logger.log('Kilit sonrası işlem hatası: ' + err); } });
  // Belge okuma birkaç saniye sürer
  if (kontrol) otomatikKontrol(kontrol);
}

/* ------------------------------------------------------------------ */
/* 2a) TEMİZLİK: her 10 dakikada bir, yarım kalan başvuruları tamamlar  */
/*     (kodu ve durumu boş kalmış satırlar). Tetikleyiciyi kurmak için  */
/*     bir kez "tetikleyiciKur" çalıştırın.                             */
/* ------------------------------------------------------------------ */
function temizlik() {
  if (!props.getProperty('TABLO')) return;
  const basla = Date.now();
  const ss = SpreadsheetApp.openById(props.getProperty('TABLO'));
  const guncellenecek = [];
  let islenen = 0;
  const tarihMi = x => Object.prototype.toString.call(x) === '[object Date]';

  Object.keys(FORMLAR).forEach(k => {
    const sh = ss.getSheetByName(FORMLAR[k].sayfa);
    if (!sh || sh.getLastRow() < 2) return;
    const kol = sutunlariHazirla(sh);
    const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    const veri = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
    const iE = ['E-posta Adresi', 'Email Address', 'E-posta'].map(n => bas.indexOf(n)).find(i => i >= 0);
    const iZ = ['Zaman damgası', 'Timestamp'].map(n => bas.indexOf(n)).find(i => i >= 0);
    if (iE === undefined) return;
    veri.forEach((r, i) => {
      if (islenen >= 20 || Date.now() - basla > 4 * 60000) return; // tek çalışmada en fazla 20 satır / 4 dk
      if (r[kol['Kayıt Kodu'] - 1] || r[kol['Durum'] - 1]) return; // zaten işlenmiş
      if (!String(r[iE]).trim()) return;                            // gerçek başvuru satırı değil
      if (iZ !== undefined && tarihMi(r[iZ]) && Date.now() - r[iZ].getTime() < 3 * 60000) return; // henüz işlenmekte olabilir
      const v = n => { const j = bas.indexOf(n); return j < 0 ? '' : String(r[j]).trim(); };
      Logger.log('Temizlik: ' + FORMLAR[k].sayfa + ' satır ' + (i + 2) + ' tamamlanıyor');
      kayitIsle(sh, i + 2, v, true);
      islenen++;
      if (guncellenecek.indexOf(k) < 0) guncellenecek.push(k);
    });
  });
  guncellenecek.forEach(k => { try { kontenjanGuncelle(k); } catch (err) { Logger.log('kontenjanGuncelle: ' + err); } });
  if (islenen) Logger.log('Temizlik: ' + islenen + ' satır tamamlandı.');
}

/** Temizlik (10 dk) ve gece yedeği tetikleyicilerini kurar. İki kez çalıştırsanız çift kurmaz. */
function tetikleyiciKur() {
  const var_ = ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction());
  if (var_.indexOf('temizlik') < 0) ScriptApp.newTrigger('temizlik').timeBased().everyMinutes(10).create();
  if (var_.indexOf('gunlukYedek') < 0) ScriptApp.newTrigger('gunlukYedek').timeBased().atHour(3).everyDays(1).inTimezone('Europe/Istanbul').create();
  Logger.log('Tetikleyiciler: ' + ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction()).join(', '));
}

/* ------------------------------------------------------------------ */
/* 2c) YEDEK: her gece 03:00 (Türkiye saati). Elle de çalıştırılabilir. */
/*     Tablonun kopyası + her sekmenin CSV'si + sayaçlar/ayarlar        */
/* ------------------------------------------------------------------ */
function gunlukYedek() {
  const id = props.getProperty('TABLO');
  if (!id) return;
  const ss = SpreadsheetApp.openById(id);
  const klasor = yedekKlasoru();
  const damga = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd_HH-mm');
  DriveApp.getFileById(id).makeCopy('YEDEK ' + damga + ' · Kayıtlar', klasor);
  ss.getSheets().forEach(sh => {
    const d = sh.getDataRange().getDisplayValues();
    const csv = '﻿' + d.map(r => r.map(h => '"' + String(h).replace(/"/g, '""') + '"').join(',')).join('\n');
    klasor.createFile('YEDEK ' + damga + ' · ' + sh.getName() + '.csv', csv, MimeType.CSV);
  });
  klasor.createFile('YEDEK ' + damga + ' · sayaclar-ve-ayarlar.json', JSON.stringify(props.getProperties(), null, 1), MimeType.PLAIN_TEXT);
  const sinir = Date.now() - AYARLAR.YEDEK_GUN * 864e5;
  const it = klasor.getFiles();
  while (it.hasNext()) { const f = it.next(); if (f.getDateCreated().getTime() < sinir) f.setTrashed(true); }
  Logger.log('Yedek alındı: ' + damga + ' · klasör: ' + klasor.getUrl());
}

function yedekKlasoru() {
  const kayitli = props.getProperty('YEDEK_KLASOR_ID');
  if (kayitli) { try { return DriveApp.getFolderById(kayitli); } catch (err) { /* silinmiş: yenisini aç */ } }
  const f = DriveApp.createFolder(AYARLAR.YEDEK_KLASOR);
  props.setProperty('YEDEK_KLASOR_ID', f.getId());
  return f;
}

/** Canlıya geçince bir kez çalıştırın: sifirla artık çalışmaz (yanlışlıkla silmeyi önler). */
function canliIsaretiKoy() { props.setProperty('CANLI', '1'); Logger.log('CANLI işaretlendi. sifirla artık çalışmaz.'); }
function canliIsaretiKaldir() { props.deleteProperty('CANLI'); Logger.log('CANLI işareti kaldırıldı.'); }

/* ------------------------------------------------------------------ */
/* 2b) OTOMATİK BELGE KONTROLÜ                                          */
/* ------------------------------------------------------------------ */
function otomatikKontrol(c) {
  const sh = c.sh, row = c.row, v = c.v;
  const kol = sutunlariHazirla(sh);
  const yaz = (sonuc, barkod) => sh.getRange(row, kol['Otomatik Kontrol'], 1, 2).setValues([[sonuc, barkod || '']]);
  try {
    const ogr = ogrenciMi(v(TUR));
    const red = [], uyari = [];
    let barkod = '';

    // --- Öğrenci / mezun belgesi ---
    const belgeId = dosyaId(v(ogr ? SORU.OGR_BELGE : SORU.MEZ_BELGE));
    if (!belgeId) {
      red.push(ogr ? 'Öğrenci belgesi yüklenmemiştir.' : 'Mezun belgesi yüklenmemiştir.');
    } else {
      const b = dosyaOku(belgeId, c.eposta);
      const t = katla(b.metin);
      if (b.tekrar && b.tekrar !== c.eposta) red.push('Yüklenen belge başka bir başvuruda kullanılmıştır.');
      if (t.length < 40) {
        uyari.push('Belge okunamadı (taranmış/fotoğraf olabilir) — elle kontrol edin');
      } else {
        if (!/e-?devlet|turkiye\.gov\.tr|barkod/.test(t)) red.push("Yüklenen belge e-Devlet'ten alınmış barkodlu belge değildir.");
        const ogrBelgesi = /ogrenci belgesi/.test(t), mezBelgesi = /mezun belgesi|mezuniyet belgesi/.test(t);
        if (ogr && !ogrBelgesi) red.push(mezBelgesi ? 'Formda "öğrenci" seçtiniz ancak mezun belgesi yüklediniz.' : 'Yüklenen belge öğrenci belgesi değildir.');
        if (!ogr && !mezBelgesi) red.push(ogrBelgesi ? 'Formda "uzman/mezun" seçtiniz ancak öğrenci belgesi yüklediniz. Öğrenciyseniz formu "öğrenci" seçerek yeniden doldurun.' : 'Yüklenen belge e-Devlet mezun belgesi değildir.');
        if (!/psikoloji|rehberlik|psikolojik danisma|\btip\b|tip fakultesi/.test(t)) red.push('Zirve yalnızca Psikoloji, PDR ve Tıp bölümlerine açıktır; belgenizde uygun bölüm görünmemektedir.');
        const adlar = katla(v('Ad Soyad')).split(/\s+/).filter(x => x.length > 1);
        const eksik = adlar.filter(a => t.indexOf(a) < 0);
        if (adlar.length && eksik.length === adlar.length) red.push('Belgedeki ad soyad, formdaki bilgilerle eşleşmemektedir.');
        else if (eksik.length) uyari.push('İsmin bir kısmı belgede bulunamadı (' + eksik.join(', ') + ')');
        const m = b.metin.match(/barkod[^A-Za-z0-9]{0,15}(?:no|numaras[ıi])?[^A-Za-z0-9]{0,5}([A-Z0-9][A-Z0-9-]{7,})/i);
        barkod = m ? m[1] : '';
        if (!barkod) uyari.push('Barkod numarası okunamadı');
      }
    }

    // --- Dekont (ücretli formlar) ---
    if (FORMLAR[c.k].ucretli) {
      const dId = dosyaId(v(SORU.DEKONT));
      if (!dId) red.push('Dekont yüklenmemiştir.');
      else {
        const d = dosyaOku(dId, c.eposta);
        if (d.tekrar && d.tekrar !== c.eposta) red.push('Yüklenen dekont başka bir başvuruda kullanılmıştır.');
        const t = katla(d.metin);
        if (t.length < 40) uyari.push('Dekont okunamadı — elle kontrol edin');
        else {
          if (!/dekont|havale|eft|fast|iban|alici|gonderen/.test(t)) uyari.push('Dekont banka dekontuna benzemiyor');
          const iban = AYARLAR.IBAN.replace(/\D/g, '');
          if (iban.length >= 20 && t.replace(/\D/g, '').indexOf(iban.slice(-10)) < 0) uyari.push("Dekontta zirvenin IBAN'ı bulunamadı");
        }
      }
    }

    if (red.length && AYARLAR.OTOMATIK_RED) {
      yaz('❌ ' + red.join(' | '), barkod);
      sh.getRange(row, kol['Durum']).setValue(DURUM.RED);
      sh.getRange(row, kol['Not (red sebebi)']).setValue(red.join(' '));
      if (MailApp.getRemainingDailyQuota() > 0) {
        mailGonder(c.eposta, FORMLAR[c.k].etkinlik ? FORMLAR[c.k].etkinlik + ' başvurunuz hakkında' : 'Atölye başvurunuz hakkında',
          '<p>Merhaba ' + esc(v('Ad Soyad')) + ',</p><p>Başvurunuz otomatik belge kontrolünden geçemedi:</p><ul>' +
          red.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><p>Eksikliği giderip formu yeniden doldurabilirsiniz.</p>');
        sh.getRange(row, kol['E-posta Gönderildi']).setValue(new Date());
      }
      kontenjanGuncelle(c.k);
    } else if (red.length || uyari.length) {
      yaz('⚠️ ' + red.concat(uyari).join(' | '), barkod);
    } else {
      yaz('✅ Belge uygun görünüyor (barkodu yine de kontrol edin)', barkod);
    }
  } catch (err) {
    yaz('⚠️ Otomatik kontrol yapılamadı: ' + err.message);
  }
}

/** Form yanıtındaki Drive linkinden dosya kimliğini alır */
function dosyaId(deger) {
  const m = String(deger || '').match(/[?&]id=([\w-]+)/) || String(deger || '').match(/\/d\/([\w-]+)/);
  return m ? m[1] : '';
}

/**
 * PDF/görseli metne çevirir (Drive OCR) ve aynı dosyanın daha önce başka e-postayla yüklenip
 * yüklenmediğini dosya özeti (MD5) ile kontrol eder. Gerekli: Hizmetler → Drive API (v3) ekli olmalı.
 */
function dosyaOku(id, eposta) {
  const blob = DriveApp.getFileById(id).getBlob();
  const ozet = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, blob.getBytes())
    .map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
  const anahtar = 'OZET_' + ozet;
  const tekrar = props.getProperty(anahtar);
  if (!tekrar) props.setProperty(anahtar, eposta); // bu dosyayı ilk yükleyen kişi
  let metin = '';
  const gecici = Drive.Files.create({ name: 'gecici-ocr', mimeType: MimeType.GOOGLE_DOCS }, blob, { ocrLanguage: 'tr' });
  try { metin = DocumentApp.openById(gecici.id).getBody().getText(); }
  finally { Drive.Files.remove(gecici.id); }
  return { metin: metin, tekrar: tekrar };
}

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir (karşılaştırma için) */
function katla(s) {
  return String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()
    .replace(/[çÇ]/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/\s+/g, ' ');
}

/* ------------------------------------------------------------------ */
/* 3) EKİP "Durum" SÜTUNUNU DEĞİŞTİRDİĞİNDE (dekont onayı / reddi)     */
/* ------------------------------------------------------------------ */
function tabloDuzenlendi(e) {
  const sh = e.range.getSheet();
  const sayfa = sh.getName();
  const k = formBul(sayfa);
  if (!k || e.range.getRow() < 2) return;
  const kol = sutunlariHazirla(sh);
  if (e.range.getColumn() !== kol['Durum'] || e.range.getNumRows() !== 1) return;

  const row = e.range.getRow();
  const yeni = String(e.value || '');
  const basliklar = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const satir = sh.getRange(row, 1, 1, sh.getLastColumn()).getValues()[0];
  const al = n => { const i = basliklar.indexOf(n); return i < 0 ? '' : String(satir[i]).trim(); };
  const eposta = (al('E-posta Adresi') || al('Email Address') || al('E-posta')).toLowerCase();
  const etkinlik = FORMLAR[k].etkinlik || al(SECIM);
  const kisi = { ad: al('Ad Soyad'), atolye: etkinlik };
  const kod = al('Kayıt Kodu');

  const hataCell = sh.getRange(row, kol['Hata']);
  const onceki = e.oldValue === undefined ? '' : String(e.oldValue);
  // Kararı geri alır: Durum eski değerine döner, sebep "Hata" sütununa yazılır, ekrana uyarı çıkar
  const engelle = (mesaj) => {
    e.range.setValue(onceki);
    hataCell.setValue(Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM HH:mm') + ' · ' + mesaj);
    e.source.toast(mesaj, '⚠️ İşlem geri alındı', 10);
  };

  if (yeni === DURUM.ONAY || yeni === DURUM.RED) {
    // Güvenlik kapıları: yanlış satıra e-posta gitmesin
    if (onceki === DURUM.MUKERRER || onceki === DURUM.DOLU) {
      return engelle('Bu satır "' + onceki + '". Onaylanamaz/reddedilemez. İlk başvuruyu kontrol edin.');
    }
    if (!kod) return engelle('Bu satırın kayıt kodu yok (başvuru henüz işlenmemiş). Birkaç dakika bekleyin.');
    if (!eposta || eposta.indexOf('@') < 0) return engelle('Satırda geçerli bir e-posta adresi yok.');
    // Gmail günlük e-posta sınırı (normal hesapta 100): hak bittiyse işlemi geri al
    if (MailApp.getRemainingDailyQuota() < 1) {
      return engelle('Bugünkü e-posta hakkı doldu. Bu kişiyi yarın tekrar onaylayın/reddedin.');
    }
  }

  try {
    if (yeni === DURUM.ONAY) {
      mailGonder(eposta, etkinlik + ' kaydınız onaylandı · ' + kod, biletHtml(kisi, kod, etkinlik));
      sh.getRange(row, kol['E-posta Gönderildi']).setValue(new Date());
    } else if (yeni === DURUM.RED) {
      const not = al('Not (red sebebi)') || (FORMLAR[k].ucretli ? 'Ödeme veya belge kontrolünde bir sorun tespit edildi.' : 'Belge kontrolünde bir sorun tespit edildi.');
      mailGonder(eposta, etkinlik + ' başvurunuz hakkında · ' + kod,
        '<p>Merhaba ' + esc(kisi.ad) + ',</p><p><b>' + esc(kisi.atolye) + '</b> başvurunuz onaylanamadı.</p>' +
        '<p><b>Sebep:</b> ' + esc(not) + '</p><p>Eksikliği giderip formu yeniden doldurabilirsiniz.</p>');
      sh.getRange(row, kol['E-posta Gönderildi']).setValue(new Date());
    }
    if (yeni === DURUM.ONAY || yeni === DURUM.RED) hataCell.clearContent();
  } catch (err) {
    // E-posta gönderilemedi: "Onaylandı" kalmasın, sebep satıra yazılsın
    e.range.setValue(DURUM.BEKLIYOR);
    hataCell.setValue(Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM HH:mm') + ' · E-posta gönderilemedi: ' + err.message);
    e.source.toast('E-posta gönderilemedi: ' + err.message, '⚠️ ' + kod, 10);
    return;
  }
  kontenjanGuncelle(k);
  if (yeni === DURUM.ONAY || yeni === DURUM.RED) {
    e.source.toast('E-posta gönderildi. Bugün kalan e-posta hakkı: ' + MailApp.getRemainingDailyQuota(), '✅ ' + kod, 5);
  }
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
  // Veri doğrulaması yavaştır: yalnızca son satırda yoksa (ilk kurulum ya da satır eklenmişse) yeniden yazılır
  if (sh.getMaxRows() > 1 && !sh.getRange(sh.getMaxRows(), kol['Durum']).getDataValidation()) {
    const kural = SpreadsheetApp.newDataValidation()
      .requireValueInList([DURUM.BEKLIYOR, DURUM.ONAY, DURUM.RED, DURUM.MUKERRER, DURUM.DOLU], true).build();
    sh.getRange(2, kol['Durum'], sh.getMaxRows() - 1, 1).setDataValidation(kural);
  }
  sh.setFrozenRows(1);
  return kol;
}

function satirlar(sh) {
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues();
}

function mukerrerMi(sh, kol, row, eposta) {
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const iE = ['E-posta Adresi', 'Email Address', 'E-posta'].map(n => bas.indexOf(n)).find(i => i >= 0);
  return satirlar(sh).some((r, i) => i + 2 !== row &&
    String(r[iE]).trim().toLowerCase() === eposta &&
    GECERSIZ.indexOf(String(r[kol['Durum'] - 1])) < 0);
}

function gecerliSayisi(sh, kol, atolye) {
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const iA = bas.indexOf(SECIM);
  return satirlar(sh).filter(r =>
    GECERSIZ.indexOf(String(r[kol['Durum'] - 1])) < 0 &&
    (!atolye || String(r[iA]) === atolye)).length;
}

/** Bir atölyedeki geçerli (bekleyen + onaylı) başvuru sayısı; haricSatir sayılmaz */
function atolyeSayisi(sh, kol, atolye, haricSatir) {
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const iA = bas.indexOf(SECIM);
  return satirlar(sh).filter((r, i) => i + 2 !== haricSatir &&
    GECERSIZ.indexOf(String(r[kol['Durum'] - 1])) < 0 &&
    String(r[iA]) === atolye).length;
}

function kontenjanGuncelle(k) {
  const sh = SpreadsheetApp.openById(props.getProperty('TABLO')).getSheetByName(FORMLAR[k].sayfa);
  const kol = sutunlariHazirla(sh);
  const f = FormApp.openById(props.getProperty(k + '_FORM'));
  // Bekleyen + onaylanan başvurular kontenjandan düşer; reddedilenlerin yeri boşalır
  if (k === 'ATOLYE') {
    const soru = f.getItems(FormApp.ItemType.MULTIPLE_CHOICE).find(it => it.getTitle() === SECIM).asMultipleChoiceItem();
    const acik = AYARLAR.ATOLYELER.filter(a => gecerliSayisi(sh, kol, a.ad) < a.kontenjan).map(a => a.ad);
    if (acik.length === 0) {
      f.setAcceptingResponses(false).setCustomClosedFormMessage('Tüm atölyelerin kontenjanı dolmuştur. İlginiz için teşekkür ederiz.');
    } else { soru.setChoiceValues(acik); f.setAcceptingResponses(true); }
    return;
  }
  // Seminer ve Rashid: gizli toplam limit + öğrenci limiti
  const lim = limitAl(k);
  const say = sayilar(sh, kol);
  if (say.toplam >= lim.toplam) {
    f.setAcceptingResponses(false).setCustomClosedFormMessage('Kontenjan dolmuştur. İlginiz için teşekkür ederiz.');
    return;
  }
  f.setAcceptingResponses(true);
  // Öğrenci kotası dolunca "Öğrenciyim" seçeneği kalkar; form yalnızca uzman/mezun kabul eder
  const tur = f.getItems(FormApp.ItemType.MULTIPLE_CHOICE).find(it => it.getTitle() === TUR).asMultipleChoiceItem();
  const sayfa = ad => f.getItems(FormApp.ItemType.PAGE_BREAK).map(i => i.asPageBreakItem()).find(p => p.getTitle() === ad);
  const secenekler = [];
  if (say.ogrenci < lim.ogrenciMax) secenekler.push(tur.createChoice(OGR_SECENEK, sayfa('Öğrenci bilgileri')));
  secenekler.push(tur.createChoice(MEZ_SECENEK, sayfa('Mezun bilgileri')));
  tur.setChoices(secenekler);
  tur.setHelpText(say.ogrenci < lim.ogrenciMax
    ? 'Öğrenciyseniz öğrenci belgesi, uzman/mezunsanız mezun belgesi istenecek. Yanlış seçim yapılan başvurular reddedilir.'
    : 'Öğrenci kontenjanı dolmuştur; bu aşamada yalnızca uzman/mezun başvurusu alınmaktadır.');
}

function limitAl(k) {
  if (k === 'SEMINER') return AYARLAR.SEMINER_KONTENJAN;
  if (k === 'RASHID') return AYARLAR.RASHID_ATOLYE;
  return null;
}

const ogrenciMi = tur => String(tur).indexOf('Öğrenci') === 0;

/** Geçerli (bekleyen + onaylı) başvuru sayıları; haricSatir sayılmaz */
function sayilar(sh, kol, haricSatir) {
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const iT = bas.indexOf(TUR);
  const say = { toplam: 0, ogrenci: 0 };
  satirlar(sh).forEach((r, i) => {
    if (i + 2 === haricSatir || GECERSIZ.indexOf(String(r[kol['Durum'] - 1])) > -1) return;
    say.toplam++;
    if (ogrenciMi(r[iT])) say.ogrenci++;
  });
  return say;
}

/** Anlık durumu görmek için çalıştırın (öğrenci / uzman / toplam) */
function kontenjanDurumu() {
  ['SEMINER', 'RASHID'].forEach(k => {
    const sh = SpreadsheetApp.openById(props.getProperty('TABLO')).getSheetByName(FORMLAR[k].sayfa);
    const s = sayilar(sh, sutunlariHazirla(sh)), l = limitAl(k);
    Logger.log(FORMLAR[k].etkinlik + ': öğrenci ' + s.ogrenci + '/' + l.ogrenciMax + ' · uzman ' + (s.toplam - s.ogrenci) + ' · toplam ' + s.toplam + '/' + l.toplam);
  });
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
  return '<div style="font-family:Arial,sans-serif;max-width:520px;border:1px solid #cfe9f2;border-radius:14px;overflow:hidden">' +
    '<div style="background:#0f3f70;color:#fff;padding:20px"><div style="font-size:22px;font-weight:bold">TRAUM Zirve 2026</div>' +
    '<div style="color:#7fd9ec">' + esc(etkinlik) + '</div></div>' +
    '<div style="padding:20px"><p>Merhaba <b>' + esc(kisi.ad) + '</b>,</p><p>Kaydınız onaylandı. Etkinlik girişinde bu QR kodu ve kimliğinizi gösteriniz.</p>' +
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
