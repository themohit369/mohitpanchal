/* Addresses and titles of the pages, and the count of page views. */
const AT = {"home":"/","work":"/work","about":"/about","laws":"/why-screens-work","atomic":"/atoms-to-pages","system":"/design-systems-explained","legal":"/legal-notice","privacy":"/privacy-policy","versions":"/versions"}, TITLES = {"home":"Mohit Panchal — Product Designer, UI/UX + Front-end","work":"UI/UX, Templates & Website Design Work — Mohit Panchal","about":"About — Product Designer, UI/UX + Front-end | Mohit Panchal","laws":"Why Screens Work — Laws of UX Study Guide | Mohit Panchal","atomic":"Atoms to Pages — Atomic Design Study Guide | Mohit Panchal","system":"Design Systems Explained — A Practical Handbook | Mohit Panchal","legal":"Legal Notice — Mohit Panchal","privacy":"Privacy Policy — Mohit Panchal","powerpack-elements":"PowerPack Elements — UI/UX Case Study | Mohit Panchal","max-addons":"Max Addons — Brand & UI/UX Case Study | Mohit Panchal","wordcamp-rajasthan":"WordCamp Rajasthan — Logo Case Study | Mohit Panchal","versions":"Earlier Versions of This Website — Mohit Panchal"};
export const pathOf = (r) => AT[r] || (r === '404' ? '/404' : '/work/' + r);
export const routeAt = (p) => { p = p.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1'); return Object.keys(AT).find((k) => AT[k] === p) || p.match(/^\/work\/([\w-]+)$/)?.[1] || ''; };
export const titleOf = (r, c) => TITLES[r] || (c ? c.title + ' — Case Study | Mohit Panchal' : 'Page not found — Mohit Panchal');
/* The browser's own history calls, taken before Google Analytics wraps them: it would count every page change a second time. */
export const push = history.pushState.bind(history), keep = history.replaceState.bind(history);
/* Google Analytics, on the real address only */
const ID = 'G-GQXNW3SC4F';
export function seenPage(route) {
  if (location.host !== 'mohitpanchal.vercel.app') return;
  if (!window.gtag) { window.dataLayer = []; window.gtag = function () { window.dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', ID, { send_page_view: false }); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); }
  gtag('event', 'page_view', { page_title: document.title, page_location: location.origin + pathOf(route), page_path: pathOf(route) });
}
