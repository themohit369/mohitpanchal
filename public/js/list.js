/* Services as one row of quiet cards, name and words at the foot of each; under the pointer a card fills with blue from the point where it was entered.
   The words live in data.js: services. */

export const list = (head, services, esc) => `<section class="sec sl">${head}<ul>${services.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ul></section>`;

/** The blue starts where the pointer comes in and leaves where it goes out; `tick` is called on entering. */
export function listPlay(host, tick) {
  host.querySelectorAll('li').forEach((c) => {
    const at = (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); };
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { at(e); tick(); } }); c.addEventListener('pointerleave', at);
  });
}
