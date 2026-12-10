// Geri sayım (saat belli olunca buradaki T09:00 değerini güncelleyin)
const target = new Date('2026-12-28T09:00:00+03:00');
const pad = n => String(n).padStart(2, '0');
function tick() {
  const diff = Math.max(0, target - new Date());
  document.getElementById('cd-d').textContent = Math.floor(diff / 864e5);
  document.getElementById('cd-h').textContent = pad(Math.floor(diff / 36e5) % 24);
  document.getElementById('cd-m').textContent = pad(Math.floor(diff / 6e4) % 60);
  document.getElementById('cd-s').textContent = pad(Math.floor(diff / 1e3) % 60);
}
tick(); setInterval(tick, 1000);

// Menü
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40));
document.getElementById('menuBtn').onclick = () => menu.classList.toggle('open');
menu.querySelectorAll('a').forEach(a => a.onclick = () => menu.classList.remove('open'));

// Kayıt sekmeleri (Panel / Atölye)
document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
  document.querySelectorAll('.steps').forEach(s => s.hidden = s.dataset.panel !== t.dataset.tab);
});

// KSYS kayıt linki: link belli olunca aşağıya yazın, düğme otomatik aktifleşir
const KSYS_URL = '';
const ksys = document.getElementById('ksysLink');
if (KSYS_URL) {
  ksys.href = KSYS_URL; ksys.target = '_blank'; ksys.rel = 'noopener';
  ksys.textContent = 'KSYS Kayıt Sayfasına Git ↗'; ksys.removeAttribute('aria-disabled');
} else {
  ksys.onclick = e => e.preventDefault();
}
