// The small demos on the guide pages change their words when a button is pressed. Here each demo is tried out once, unseen,
// in both of its states; the larger size is then kept, so neither the button nor the card changes size afterwards.
const size = (e) => e.getBoundingClientRect();

export function steady(host) {
  let last = null, width = 0, busy = false;
  const fit = async () => {
    const demo = host.querySelector('.demo'); if (busy || !demo || !demo.offsetWidth) return;
    const key = demo.closest('.panel')?.querySelector('.lx-l .on')?.textContent ?? '', b = demo.querySelector('.d-bar>button.chip');
    if (demo === last?.demo && key === last.key && innerWidth === width) return;
    last = { demo, key }; width = innerWidth; busy = true;
    const stop = (e) => e.stopPropagation(), parts = () => [demo, ...demo.querySelectorAll('.d-bar>p,.d-bar>button.chip')];
    parts().forEach((e) => { e.style.minHeight = e.style.minWidth = ''; }); demo.classList.add('trying');
    const one = parts().map(size); let two = one;
    const turn = async () => { b.click(); for (let i = 0; i < 4; i++) await null; }; // the new words are there before the next picture is drawn
    if (b) { host.addEventListener('click', stop); await turn(); two = parts().map(size); await turn(); host.removeEventListener('click', stop); }
    parts().forEach((e, i) => { const h = Math.max(one[i]?.height ?? 0, two[i]?.height ?? 0); e.style.minHeight = `${Math.ceil(h)}px`; if (e.matches('button')) e.style.minWidth = `${Math.ceil(Math.max(one[i].width, two[i]?.width ?? 0))}px`; });
    demo.querySelectorAll('button:not(.chip.on)').forEach((e) => { if (!e.closest('.d-fit,.d-bar')) e.style.minWidth = `${Math.ceil(size(e).width)}px`; }); // "Start" turns into a number, for example
    demo.offsetWidth; demo.classList.remove('trying'); busy = false;
  };
  const eye = new MutationObserver(fit); eye.observe(host, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', fit); document.fonts.ready.then(() => { width = 0; fit(); }); fit();
  return () => { eye.disconnect(); removeEventListener('resize', fit); };
}
