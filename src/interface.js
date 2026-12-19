const theme = document.querySelector('#theme');
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  redraw();
}
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
  const saved = localStorage.getItem('portfolio-theme');
  if (saved) dark = saved === 'dark';
} catch { /* Local files may have storage disabled. */ }
applyTheme(dark);
theme.onclick = () => {
  dark = !dark;
  applyTheme(dark);
  try { localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light') } catch {}
};

const copy = document.querySelector('#copy');
const profile = document.querySelector('footer a');
let timer;
copy.onclick = async () => {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(profile.href);
    copy.textContent = 'Ссылка скопирована';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(profile);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = 'Скопируйте адрес ссылки через меню';
  }
  timer = setTimeout(() => { copy.textContent = 'Скопировать GitHub' }, 3500);
};
