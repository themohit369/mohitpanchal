/** What the stone and the big scenes tell each other. */
export const stage = {
  name: null, // the box of the big name in the window, a place to keep free
  stone: null, // the stone as a body: { x, y, unit (px), q (angle), on, grip, t }, for the things it can hit
  hit: [0, 0], // what those hits give back to it (px a second)
  path: false, // the section one enters through the stone (path.js) is on this page
  lamp: null, // the arrow of the footer as a light: { x, y (window), k (how bright) }
  veil: 0, // how far that section has taken the place of the stone
};
