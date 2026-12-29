/* Tools & capabilities on the About page as a simple bento: only the words, in tiles with an inner shadow.
   The words come from data.js. TILE gives a word its width and colour, in the order of the grid; a new word without an entry becomes a small tile. */
const TILE = {
  'UX Design': 'wide blue', 'Prototyping': '', 'Visual Design': 'or',
  'User Research': '', 'User-Centered Design': 'wide dark', 'Wireframing': '',
  'Decision Making': '', 'Website Templates': '', 'Graphic Design': '', 'Web Accessibility (WCAG)': '',
};
const ORDER = Object.keys(TILE), place = (t) => (ORDER.indexOf(t) + 1 || 99);

export const bento = (words, esc) => `<ul class="bn">${[...words].sort((a, b) => place(a) - place(b)).map((t) => `<li class="${TILE[t] || ''}"><h3>${esc(t)}</h3></li>`).join('')}</ul>`;
