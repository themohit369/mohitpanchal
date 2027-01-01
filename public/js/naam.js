/* The corner name (1 Jan 2027, the user's idea): it runs through five scripts and rests in Hindi. It plays when a page opens, when the name comes back after the big one in the hero, and under the mouse. */
const WORDS = ['Mohit', 'モヒト', '모히트', 'Мохит', 'موهيت', 'मोहित'], body = document.body, calm = matchMedia('(prefers-reduced-motion:reduce)');
const el = document.querySelector('.brand .nmw'); let busy = false, want = false, fonts;
const shown = () => body.classList.contains('go') && !['big1', 'inroom', 'under1', 'nohf'].some((c) => body.classList.contains(c));
const roll = async (word, ms, last) => {
  const old = el.firstElementChild, neu = document.createElement('b'); neu.textContent = word; neu.className = 'in'; el.append(neu);
  const w = neu.getBoundingClientRect().width, o = { duration: ms, easing: last ? 'cubic-bezier(.16,1,.3,1)' : 'cubic-bezier(.4,0,.3,1)', fill: 'both' };
  const a = [el.animate([{ width: el.getBoundingClientRect().width + 'px' }, { width: w + 'px' }], o), old.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], o), neu.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], o)];
  await Promise.all(a.map((x) => x.finished.catch(() => 0))); old.remove(); neu.className = ''; a.forEach((x) => x.cancel());
};
async function play(delay = 0) {
  if (!el || busy || calm.matches || document.hidden) return; busy = true;
  try {
    fonts ||= Promise.all(WORDS.map((w) => document.fonts.load('500 28px Naam', w))); await Promise.race([fonts.catch(() => 0), new Promise((r) => setTimeout(r, 1500))]);
    if (delay) await new Promise((r) => setTimeout(r, delay));
    for (let i = 0; i < WORDS.length; i++) { const last = i === WORDS.length - 1; await roll(WORDS[i], last ? 520 : 130 + i * 12, last); if (!last) await new Promise((r) => setTimeout(r, 50 + i * 12)); }
  } finally { busy = false; }
}
const look = () => { if (body.classList.contains('big1')) want = true; else if (want && shown()) { want = false; play(260); } };
/** A new page has opened. */
export const naam = () => { want = true; look(); };
if (el) { new MutationObserver(look).observe(body, { attributes: true, attributeFilter: ['class'] }); el.closest('.brand').addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') play(); }); }
