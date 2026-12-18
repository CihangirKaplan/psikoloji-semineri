// Güvenli öğe seçici: bir öğe sayfadan silinse bile diğer özellikler çalışmaya devam eder
const $ = id => document.getElementById(id) || document.createElement('div');

// Geri sayım: zirve 28 Aralık 2026, saat 09:00 (Türkiye saati)
const target = new Date('2026-12-28T09:00:00+03:00');
const pad = n => String(n).padStart(2, '0');
function tick() {
  const diff = Math.max(0, target - new Date());
  if (!diff) { const c = $('countdown'); c.classList.add('done'); c.textContent = 'Zirve başladı!'; return; }
  $('cd-d').textContent = Math.floor(diff / 864e5);
  $('cd-h').textContent = pad(Math.floor(diff / 36e5) % 24);
  $('cd-m').textContent = pad(Math.floor(diff / 6e4) % 60);
  $('cd-s').textContent = pad(Math.floor(diff / 1e3) % 60);
}
tick(); setInterval(tick, 1000);

// Menü
const nav = $('nav');
const menu = $('menu');

const menuAc = acik => { menu.classList.toggle('open', acik); $('menuBtn').setAttribute('aria-expanded', acik); $('menuBtn').setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç'); };
$('menuBtn').onclick = () => menuAc(!menu.classList.contains('open'));
menu.querySelectorAll('a').forEach(a => a.onclick = () => menuAc(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { menuAc(false); $('menuBtn').focus(); } });

// Kayıt sekmeleri (Seminer / Dr. Tayyab Rashid ile Ustalık Sınıfı (Master Class) / Eş Zamanlı Psi-Lab Atölyeleri)
const tabs = [...document.querySelectorAll('.tab')];
tabs.forEach((t, i) => {
  t.onclick = () => {
    tabs.forEach(x => { const on = x === t; x.classList.toggle('active', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('[role="tabpanel"]').forEach(s => s.hidden = s.dataset.panel !== t.dataset.tab);
  };
  // Klavye: sağ/sol ok, Home, End ile sekmeler arasında gezinme
  t.onkeydown = e => {
    const j = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1}[e.key];
    if (j === undefined) return;
    e.preventDefault(); const n = tabs[(j + tabs.length) % tabs.length]; n.click(); n.focus();
  };
});

// Etkinlik kartlarındaki düğmeler doğru sekmeyi açar
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () =>
  (document.querySelector('.tab[data-tab="' + b.dataset.goto + '"]') || {click(){}}).click()));

// Psi-Lab atölye kartları: karta tıklayınca ayrıntı penceresi açılır
const wsDlg = $('wsDialog'), wsBody = $('wsDlgBody');
if (wsDlg.showModal) {
  const wsDlgBtn = wsDlg.querySelector('.btn');
  const wsGoster = (parcalar, goto, yazi) => {
    wsBody.textContent = '';
    wsBody.append(...parcalar);
    wsDlgBtn.dataset.goto = goto; wsDlgBtn.textContent = yazi;
    wsDlg.scrollTop = 0; wsDlg.showModal(); document.documentElement.classList.add('modal-open');
  };
  const wsAc = kart => {
    const no = kart.querySelector('.ws-no').cloneNode(true);
    const h = document.createElement('h3'); h.id = 'wsDlgTitle'; h.textContent = kart.querySelector('h4').textContent;
    const who = kart.querySelector('.who').cloneNode(true);
    const det = kart.querySelector('.ws-detail').cloneNode(true); det.hidden = false;
    wsGoster([no, h, who, det], 'atolye', 'Eş Zamanlı Psi-Lab Atölyeleri Kaydı');
  };
  document.querySelectorAll('.ws').forEach(k => k.addEventListener('click', () => wsAc(k)));
  // Ustalık sınıfı: "Ustalık sınıfı hakkında" düğmesi aynı pencereyi açar
  document.querySelectorAll('.ev-about-btn').forEach(b => b.addEventListener('click', () => {
    const kart = b.closest('.event');
    const no = document.createElement('span'); no.className = 'ws-no'; no.textContent = 'Ustalık Sınıfı · 13:30 – 14:45';
    const h = document.createElement('h3'); h.id = 'wsDlgTitle'; h.textContent = kart.querySelector('h3').textContent;
    const alt = document.createElement('p'); alt.className = 'ev-sub-dlg'; alt.textContent = kart.querySelector('.ev-sub').textContent;
    const who = kart.querySelector('.who').cloneNode(true);
    const det = kart.querySelector('.ev-about-detail').cloneNode(true); det.hidden = false;
    wsGoster([no, h, alt, who, det], 'rashid', 'Dr. Tayyab Rashid ile Ustalık Sınıfı (Master Class) Kaydı');
  }));
  const wsKapat = () => { if (wsDlg.open) wsDlg.close(); };
  wsDlg.addEventListener('close', () => document.documentElement.classList.remove('modal-open'));
  wsDlg.querySelector('.ws-close').onclick = wsKapat;
  wsDlgBtn.addEventListener('click', wsKapat);
  wsDlg.addEventListener('click', e => { if (e.target === wsDlg) wsKapat(); }); // boşluğa tıklayınca kapanır
}

// Kayıt formu linkleri: Google Form linkleri belli olunca aşağıya yazın, düğmeler otomatik aktifleşir
// Yeni kurulumdan ("linkleriGoster") çıkan 3 viewform linkini buraya yazın
const SEMINER_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfCEcNQeJf4pt8EFJ_voDMYNirOeZ7zB3pfBoVrqfdSzEcRmw/viewform';
const RASHID_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdm2gMKc95mmQzkWDlatM5Sn1y6r-z79c-aDTSn2pjFEC0W2w/viewform';
const ATOLYE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfkIvyllS5C8c5uZwzfQ57a9E6Dk0V3apQzVuTUrLzND8_B1A/viewform';
[['heroSeminerLink', SEMINER_FORM_URL, 'Seminere Hemen Kayıt ↗'], ['seminerLink', SEMINER_FORM_URL, 'Seminer Kayıt Formu ↗'], ['rashidLink', RASHID_FORM_URL, 'Dr. Tayyab Rashid ile Ustalık Sınıfı (Master Class) Kayıt Formu ↗'], ['atolyeLink', ATOLYE_FORM_URL, 'Eş Zamanlı Psi-Lab Atölyeleri Kayıt Formu ↗']].forEach(([id, url, text]) => {
  const a = $(id);
  if (/^https:\/\//.test(url)) {
    a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text; a.removeAttribute('aria-disabled');
  } else {
    a.addEventListener('click', e => { e.preventDefault(); toast('Kayıt formu çok yakında açılacak.'); });
  }
});

// Kaydırma: menü gölgesi, ilerleme çubuğu, yukarı düğmesi, mobil kayıt çubuğu, aktif menü
const links = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
const sections = links.map(a => document.querySelector(a.getAttribute('href')));
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle('scrolled', y > 40);
  $('progress').style.width = (h > 0 ? y / h * 100 : 0) + '%';
  $('toTop').classList.toggle('show', y > 600);
  const kayit = $('kayit').getBoundingClientRect();
  $('mobileCta').classList.toggle('show', y > 500 && (kayit.top > innerHeight || kayit.bottom < 0));
  let cur = -1; sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 140) cur = i; });
  links.forEach((a, i) => a.classList.toggle('active', i === cur));
}
addEventListener('scroll', onScroll, {passive: true}); onScroll();
$('toTop').onclick = () => scrollTo({top: 0, behavior: 'smooth'});

// Kaydırınca beliren öğeler
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Kısa bildirim
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2500); }

// Takvime ekle (.ics dosyası indirir; saat belli olunca DTSTART/DTEND güncellenmeli)
$('calBtn').onclick = () => {
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TRAUM//Zirve//TR','BEGIN:VEVENT','UID:traum-2026@zirve',
    'DTSTAMP:20261211T000000Z','DTSTART:20261228T060000Z',
    'SUMMARY:TRAUM Uluslararası Psikolojik Dayanıklılık Zirvesi',
    'DESCRIPTION:Dr. Tayyab Rashid - Acıdan Güce: Travma\\, Dayanıklılık ve İyileşme. ' + location.href,
    'LOCATION:Necmettin Erbakan Üniversitesi Ahmet Keleşoğlu Kütüphanesi\\, Konya','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'}));
  a.download = 'TRAUM-Zirve-2026.ics'; a.click();
  toast('Takvim dosyası indirildi.');
};

// Paylaş
const shareText = 'TRAUM Uluslararası Psikolojik Dayanıklılık Zirvesi · 28 Aralık 2026 · Konya · Dr. Tayyab Rashid';
$('waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + location.href);
$('shareBtn').onclick = async () => {
  if (navigator.share) { try { await navigator.share({title: 'TRAUM Zirve 2026', text: shareText, url: location.href}); } catch (e) {} }
  else { try { await navigator.clipboard.writeText(location.href); toast('Bağlantı kopyalandı.'); } catch (e) { prompt('Bağlantıyı kopyalayın:', location.href); } }
};

// Program: zirve günü saate göre o anki oturum vurgulanır; diğer zamanlarda ilk oturum vurgulu kalır
(function () {
  const items = Array.from(document.querySelectorAll('.timeline li'));
  if (!items.length) return;
  const starts = items.map(li => {
    const m = (li.querySelector('.time') || {}).textContent.match(/(\d{1,2}):(\d{2})/);
    return m ? +m[1] * 60 + +m[2] : 0;
  });
  function guncelle() {
    let idx = 0;
    const tr = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
    const gun = tr.getFullYear() === 2026 && tr.getMonth() === 11 && tr.getDate() === 28;
    if (gun) {
      const dk = tr.getHours() * 60 + tr.getMinutes();
      starts.forEach((b, i) => { if (dk >= b) idx = i; });
    }
    items.forEach((li, i) => li.classList.toggle('now', i === idx));
  }
  guncelle();
  setInterval(guncelle, 60000);
})();

