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

// Form (şimdilik yalnızca teşekkür mesajı gösterir; gerçek kayıt için Google Form / Formspree bağlanacak)
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('formMsg').hidden = false;
  e.target.reset();
});
