/* The part to try on the pages of Atoms to Pages and Design Systems Explained (1 Jan 2027 14:10, the user: as many options as before, in every book). Tabs, each with something to choose. The Laws page has its own (lib/guides.js). */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ATOMIC = {
  tabs: [['stages', 'Five stages'], ['principles', 'Principles'], ['matrix', 'Design to code'], ['chapters', 'Book chapters'], ['check', 'Checklist'], ['quiz', 'Quiz']],
  stages: [
    { name: 'Atoms', kick: 'Basic parts', line: 'The smallest parts of an interface. Split one further and it loses its use.', a: ['The chemistry', 'Hydrogen and carbon are the basic elements of matter. On a screen, the basic elements are a label, a field, a button and an icon.'], b: ['In practice', 'Atoms are Figma components and React primitives that use shared tokens. Nobody designs an atom to be a whole feature. Its job is to keep color, contrast and touch size right everywhere.'], key: 'Atoms carry the shared choices. Change the brand color or the corner once, and every part above gets it.', cap: 'Tokens and a button atom', code: `:root {
  --color-action: #204bff;
  --color-on-action: #ffffff;
  --radius-control: 8px;
}

.button {
  min-height: 44px;
  padding: 8px 16px;
  border: 0;
  border-radius: var(--radius-control);
  background: var(--color-action);
  color: var(--color-on-action);
}` },
    { name: 'Molecules', kick: 'One small job', line: 'A few atoms joined to do one simple job.', a: ['The chemistry', 'Two hydrogen atoms and one oxygen atom make water. A label, a field and a button make a search form.'], b: ['In practice', 'Most of a UI library lives here: search forms, form fields with help and error text, date chips, page numbers. They do something useful, and they still fit anywhere.'], key: 'Test behavior here. Keyboard use and error messages are easy to check in one small part.', cap: 'A search form made of three atoms', code: `export function SearchForm({ onSearch }) {
  return (
    <form role="search" onSubmit={onSearch}>
      <Label htmlFor="q">Search the catalog</Label>
      <Input id="q" name="q" type="search" />
      <Button type="submit">Search</Button>
    </form>
  );
}` },
    { name: 'Organisms', kick: 'A whole section', line: 'Molecules and atoms that form one clear section of a screen.', a: ['The chemistry', 'Molecules form cells and organs. A site header, a grid of cards or a comment list is an organism.'], b: ['In practice', 'This is where clients start to see the product. In React they are the feature components: a header, a card grid, a list of testimonials.'], key: 'Check an organism with nothing in it, with one item, and with a hundred.', cap: 'A header that holds the search form', code: `export function SiteHeader({ links }) {
  return (
    <header className="site-header">
      <Logo />
      <NavLinks items={links} />
      <SearchForm onSearch={search} />
    </header>
  );
}` },
    { name: 'Templates', kick: 'The layout', line: 'The layout of a page, with slots where the content will go.', a: ['Chemistry ends here', 'Brad Frost stops using chemistry words at this level. Template and page are words that clients already know.'], b: ['In practice', 'Templates show if the layout works on a phone and on a desktop. One good template with clear slots replaces dozens of separate artboards.'], key: 'A template decides structure: what comes first, how wide it is, and what happens when the space runs out.', cap: 'A template with typed slots', code: `export function CatalogTemplate({ header, title, filters, results }) {
  return (
    <>
      {header}
      <main className="catalog">
        <h1>{title}</h1>
        <aside>{filters}</aside>
        <section>{results}</section>
      </main>
    </>
  );
}` },
    { name: 'Pages', kick: 'Real content', line: 'A template filled with real words, real pictures and real problems.', a: ['What changes', 'The same template becomes many pages. Each one has its own title, its own pictures and its own surprises.'], b: ['In practice', 'Placeholder text hides problems. Real titles are too long, pictures are missing, lists are empty. Test these before you call a part finished.'], key: 'When a page breaks, find the lowest level where the problem appears and fix it there.', cap: 'The template with real data', code: `export function NewBooksPage({ books }) {
  return (
    <CatalogTemplate
      header={<SiteHeader links={links} />}
      title="New this week"
      filters={<BranchFilter />}
      results={<BookGrid books={books} />}
    />
  );
}` }],
  principles: [['Do not make everything an atom', 'Not every piece of text needs to be an official part. Make atoms only for things you reuse: buttons, fields, badges. Keep one-off details inside the section that needs them.'], ['Design in both directions', 'Move between one button and the whole page. Zoom in for alignment and focus rings. Zoom out to see if the page is too full.'], ['Test early with the worst content', 'Fill your templates with a three-line German headline, a missing photo, a zero and a badge that says 9999+. Do it before you publish the part.'], ['Share one set of tokens', 'Use the same name in Figma, in CSS and in the documentation. If a color is called color.action in one place, it is called color.action in all of them.'], ['Start accessibility at the atoms', 'Visible focus, real labels and a contrast of at least 4.5:1 for text. Fix them in the atom and every form and page above gets the fix.']],
  head: ['Level', 'In Figma', 'In React and CSS', 'Example from Shelf'],
  matrix: [['Atoms', 'Variables, text styles and small components', 'CSS custom properties, <Button>, <Input>', 'Search button, field, icon'], ['Molecules', 'Components with variants, such as a field with help text', '<SearchForm>, <FormField>, <Badge>', 'The catalog search form'], ['Organisms', 'Large sections, such as headers and card grids', '<SiteHeader>, <BookGrid>', 'The header, the shelf of new books'], ['Templates', 'Layout frames with slots', 'Layout components that take slots as props', 'The catalog layout'], ['Pages', 'Screens with the final words and pictures', 'Routes that load real data', 'New this week']],
  chapters: [['Designing Systems', 'Why page-by-page design stopped working when the web moved to many screen sizes, and why teams need shared parts.', ['Screens come in every width, so one fixed picture of a page is not enough.', 'A design system gives designers and developers the same words.', 'Think in parts that work together, and then in pages.'], 'Start by counting. If a product has five versions of one button, page-by-page design is usually the reason.'], ['Atomic Design Methodology', 'The five levels: atoms, molecules, organisms, templates and pages, and how they help you think about parts and the whole at the same time.', ['Small parts combine into larger ones.', 'You move between the abstract part and the real page.', 'The five names give a team a shared language.'], 'It is not a line of steps. You sketch sections and pages to find out which atoms you need, and then clean those atoms up.'], ['Tools of the Trade', 'What makes a good pattern library, and how Pattern Lab, the tool Frost helped to build, shows parts and pages together.', ['A library should show parts in use, and not only alone.', 'Structure and content are kept apart, so one part can hold different content.', 'The library has to stay in step with the product.'], 'On this website colors, type and corners are CSS variables. One change reaches every page.'], ['The Atomic Workflow', 'How a team gets there: selling the idea, taking an interface inventory and working together instead of handing files over.', ['Collect every button and card you have. The wall of differences makes the case for you.', 'Designers and developers work at the same time.', 'Show work early and often, and skip the big reveal.'], 'The best work comes from designers who understand front-end code and developers who care about type. Shared parts bring the two together.'], ['Maintaining Design Systems', 'How to keep a system alive after launch: an owner, clear rules for changes, and making it visible.', ['A design system is a product that serves other products.', 'People need to know how to suggest a change.', 'It should be easier to use the system than to work around it.'], 'Systems die from neglect, or from too many rules. Keep the list of parts short and write down every change.']],
  check: [['Look', ['Collect screenshots of every different button, field and card', 'Sort them and count the duplicates', 'Choose one feature to begin with']], ['Build', ['Name your colors, type sizes and spaces as tokens', 'Build the button and the field with all their states', 'Build two or three molecules, one job each', 'Draw the template with slots and limits']], ['Test', ['Fill it with real content, then with difficult content', 'Try it at three widths and at 400% zoom', 'Complete a task using only the keyboard']], ['Share', ['Write a short entry for every part', 'Name an owner']]],
  quiz: [['Which of these is an atom?', ['A button', 'A search form', 'A site header', 'A catalog layout'], 0, 'Split a button and nothing useful is left.'], ['What makes a molecule a molecule?', ['It has more than five parts', 'It has its own color', 'It does one job with a few atoms', 'It fills the screen'], 2, 'One small job is the test.'], ['What does a template leave out?', ['The grid', 'The final content', 'The slots', 'The breakpoints'], 1, 'The content arrives with the page.'], ['Where do you find out if the system really works?', ['On pages with real content', 'In the token file', 'In the hover state', 'In the logo'], 0, 'Real content finds the weak spots.'], ['A card breaks when the title is long. Where is the fix?', ['On that page only', 'In the title', 'In the site header', 'In the card'], 3, 'Fix the lowest level where the problem appears.'], ['Which token name will last longest?', ['blue-button-home', 'nice-blue', 'color-action', 'color-2'], 2, 'It names the job. The color can change.'], ['When should a part join the library?', ['As soon as it is drawn', 'Never', 'When it looks finished', 'When a second place needs it'], 3, 'One use is not a pattern yet.'], ['In which order must you build the five levels?', ['Atoms first, always', 'Pages first, always', 'No fixed order', 'Templates first, always'], 2, 'You go back and forth between them.']],
};
const SYSTEM = {
  tabs: [['tokens', 'Change a token'], ['stages', 'Five layers'], ['states', 'Button states'], ['matrix', '15 components'], ['plan', '30-day plan'], ['check', 'Checklist'], ['quiz', 'Quiz']],
  stages: [
    { name: 'Foundations', kick: 'The values', line: 'The smallest choices in a product and the most repeated: color, type, spacing, corners and motion.', a: ['How to choose', 'Start from the text people read most, usually 16 pixels. Add steps you can tell apart at a glance. Work with spacing in multiples of 4.'], b: ['Never color alone', 'Always pair a color with a word or an icon. “Blocked” in red works. A red dot does not.'], key: 'A few good foundations do more for a screen than any component.', cap: 'Taskly: five text styles, seven spaces', code: `title    28 / 34
heading  20 / 28
body     16 / 24
label    14 / 20
caption  12 / 16

space  4  8  12  16  24  32  48` },
    { name: 'Tokens', kick: 'The names', line: 'A token is a name for a design decision. You stop saying “#d83a00” and start saying “color.action”.', a: ['Two levels are enough', 'A primitive token says what the color is. A semantic token says what the color is for. Many teams never need a third level.'], b: ['Name the job', 'Write color.error, and avoid color.red. One day the error color may be orange, and a token called red that is orange helps nobody.'], key: 'Components use semantic tokens and never raw values. This one rule makes themes possible.', cap: 'Two themes, the same names', code: `:root {
  --color-orange-400: #ff7a4d;
  --color-orange-600: #d83a00;
  --color-action: var(--color-orange-600);
  --space-4: 16px;
}

[data-theme="dark"] {
  --color-action: var(--color-orange-400);
}` },
    { name: 'Components', kick: 'One job each', line: 'Single parts that do one job: a button, a field, a checkbox, a badge.', a: ['Use what the browser gives you', 'A real button already works with a keyboard and a screen reader. Start from the real element and style it.'], b: ['When is it finished?', 'It has every state, it uses tokens only, it works with a keyboard, and it survives text three times as long.'], key: 'Use the same name and the same options in Figma and in code. If they differ, the two have started to drift.', cap: 'A button that uses only tokens', code: `.button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-control);
}

.button-primary {
  background: var(--color-action);
  color: var(--color-on-action);
}` },
    { name: 'Patterns', kick: 'A common problem', line: 'Several components and some advice, for a problem that comes back: a form with errors, an empty state, a search.', a: ['What a pattern adds', 'The order of the parts, the wording, and what happens when something goes wrong.'], b: ['Say what to do', 'Write “Give the task a name.” A message such as “Invalid input” tells people nothing.'], key: 'Components are words and patterns are sentences. Perfect buttons can still make a bad form.', cap: 'The rules of one pattern', code: `Form with errors

1  The message comes first, at the top
2  Then the fields
3  Then the actions, one main action

After a failed save
   keep what the person typed
   move focus to the message` },
    { name: 'Templates', kick: 'A page layout', line: 'A template places patterns on a page and says how much each area can hold.', a: ['How many?', 'Taskly has three: a list page, a detail page and a settings page. New screens start from one of them.'], b: ['Atomic Design', 'You may know atoms, molecules, organisms, templates and pages, the model Brad Frost created in 2013. The two fit together. Use the words your team remembers.'], key: 'Never start a new screen from an empty canvas.', cap: 'A list page, as a template', code: `<ListPage
  title="My tasks"
  action={<Button>New task</Button>}
  filters={<TaskFilters />}
  empty={<NoTasks />}
>
  {tasks.map((t) => <TaskRow key={t.id} {...t} />)}
</ListPage>` }],
  states: { Default: 'You can press this. It has to work on every background it can sit on.', Hover: 'You are pointing at it. It does not exist on a touch screen, so never hide information in it.', Focus: 'The keyboard is here. The ring must be visible on light and dark backgrounds.', Active: 'It noticed your press. On a phone this is the first feedback people get.', Disabled: 'Not now. Say why, nearby. A gray button explains nothing.', Loading: 'Working on it. Keep the width the same, so the page does not jump.' },
  variants: { Primary: 'The one thing most people came to do. One per screen.', Secondary: 'Other useful actions, such as Cancel.', Destructive: 'Deleting or removing something. Usually in a modal.' },
  head: ['Group', 'Components', 'Watch out for'],
  matrix: [['Actions', 'Button, link, icon', 'Links go somewhere. Buttons do something.'], ['Text input', 'Text field, text area, select', 'A visible label on each one. Placeholder text is not a label.'], ['Choices', 'Checkbox, radio, toggle', 'A toggle takes effect at once. A checkbox waits for Save.'], ['Status', 'Badge, avatar, alert', 'Words first, then color. Plan for long names.'], ['Navigation and overlays', 'Tabs, tooltip, modal', 'Escape closes a modal, and focus returns to where it was.']],
  plan: [['Look', 'Look at what you have', 'You have a list of what exists, a decision for each item, three to five principles and an owner.', [['Days 1 and 2', 'Take a screenshot of every screen, on a phone and on a desktop. Cut out the parts and group them.'], ['Day 3', 'Count each group and choose one to keep.'], ['Day 4', 'Write three to five principles that would settle an argument.'], ['Day 5', 'Write one name next to the system. That person is the owner.']]], ['Name', 'Name your foundations', 'You can style a new screen using tokens only, in light and dark.', [['Day 1', 'Build one neutral color scale and one brand scale. Write the contrast on every step.'], ['Day 2', 'Set the reading size first, then two sizes above it and two below.'], ['Day 3', 'Choose about seven steps of space. Add corners and shadows.'], ['Day 4', 'Give every value a name, then a second name for its job.'], ['Day 5', 'Give each of those names a second value, for a dark theme.']]], ['Build', 'Build 15 components', 'You can rebuild one real screen with 15 components and nothing else.', [['Day 1', 'Button, link and icon. Take your time over the button.'], ['Day 2', 'Text field, text area and select.'], ['Day 3', 'Checkbox, radio and toggle.'], ['Day 4', 'Badge, avatar and alert.'], ['Day 5', 'Tabs, tooltip and modal.']]], ['Use', 'Use it for real', 'That screen has shipped, and someone who did not build the system has used it.', [['Day 1', 'Write one short page for each component.'], ['Days 2 and 3', 'Rebuild one real screen with the library and nothing else. Write down every gap.'], ['Day 4', 'Set up one place to ask for changes, and say how fast you answer.'], ['Day 5', 'Show it. Open an empty file and build a screen in front of people.']]]],
  check: [['Look', ['Every screen captured, phone and desktop', 'Parts grouped and counted', 'One owner named']], ['Name', ['Color scales, with the contrast written on each step', 'A token for every job', 'Light and dark values checked']], ['Build', ['15 components, in design and in code', 'All states drawn', 'Keyboard and contrast checked', 'Tested with long, missing and enlarged content']], ['Use', ['One page of documentation for each component', 'One real screen shipped', 'A place to ask for changes', 'The first monthly review in the calendar']]],
  quiz: [['What is a design token?', ['A kind of icon', 'A name for a design decision', 'A paid plugin', 'A page layout'], 1, 'The name stays, the value can change.'], ['Which name is the better token?', ['color.red', 'color.error', 'color.nice', 'color.7'], 1, 'It says what the color is for.'], ['You need the same part for the third time. What now?', ['Draw it again', 'Copy it', 'Make it a component', 'Leave it out'], 2, 'The first time design it, the second time copy it, the third time make it a component.'], ['Which layer does a form with errors belong to?', ['Foundations', 'Tokens', 'Components', 'Patterns'], 3, 'It needs several components and rules about order and wording.'], ['What is the usual shortcut that teams regret?', ['Skipping week 1', 'Naming an owner', 'Testing long text', 'Writing less'], 0, 'If nobody looked at what exists, nobody agrees that a system is needed.'], ['A change breaks screens that use the button. Which number goes up?', ['Patch, 1.4.3', 'Minor, 1.5.0', 'Major, 2.0.0', 'None'], 2, 'A major version tells people that they have to act.'], ['What is the minimum contrast for body text at WCAG level AA?', ['2:1', '3:1', '4.5:1', '10:1'], 2, 'Large text and the edges of controls need 3:1.'], ['Something is needed on one screen only. What do you do?', ['Add it to the library', 'Build it there, with tokens', 'Say no', 'Detach a component'], 1, 'If it shows up on three screens, propose it for the library.']],
};
const DATA = { atomic: ATOMIC, system: SYSTEM };
const chips = (l, at, k, name) => `<div class="sg" role="group" aria-label="${name}">${l.map((n, i) => `<button type="button" data-${k}="${i}" aria-pressed="${i === at}">${n}</button>`).join('')}</div>`;

const VIEW = {
  stages: (d, s, kind, extra) => { const x = d.stages[s.stage]; return `<div class="stages">${d.stages.map((y, i) => `<button type="button" data-stage="${i}" class="${i === s.stage ? 'on' : ''}" aria-pressed="${i === s.stage}"><small>0${i + 1}</small><strong>${y.name}</strong><small>${y.kick}</small></button>`).join('')}</div>${extra.levels ? `<div class="trs lrs"><div class="slf">${extra.levels[s.stage][2]}</div></div>` : ''}<div class="stg"><div><h3 class="st">${x.name}</h3><p class="lead">${x.line}</p><div class="cell"><h4>${x.a[0]}</h4><p>${x.a[1]}</p></div><div class="lrb"><h4>${x.b[0]}</h4><p>${x.b[1]}</p></div><div class="key"><h4>Remember</h4><p>${x.key}</p></div></div><div class="code"><div class="d-bar"><p>${x.cap}</p><button type="button" class="chip" data-copy>Copy</button></div><pre tabindex="0"><code>${esc(x.code)}</code></pre></div></div>`; },
  principles: (d) => `<div class="prin">${d.principles.map(([t, p], i) => `<article><small>0${i + 1}</small><h3>${t}</h3><p>${p}</p></article>`).join('')}</div>`,
  matrix: (d) => `<table class="c${d.head.length}"><thead><tr>${d.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${d.matrix.map((r) => `<tr>${r.map((c, i) => `<td data-l="${d.head[i]}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
  sheet: (d) => VIEW.matrix({ head: d.shead, matrix: d.sheet }),
  chapters: (d, s) => { const [t, p, l, n] = d.chapters[s.chap]; return `${chips(d.chapters.map((_, i) => 'Chapter ' + (i + 1)), s.chap, 'chap', 'Chapter')}<article class="chap"><div><h3 class="st">${t}</h3><p><a class="lnk" href="https://atomicdesign.bradfrost.com/chapter-${s.chap + 1}/" target="_blank" rel="noopener noreferrer">Read the original chapter</a></p></div><div><p class="lead">${p}</p><h4>Main ideas, in my words</h4><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul><h4>My note</h4><p>${n}</p></div></article>`; },
  plan: (d, s) => { const [, t, done, days] = d.plan[s.week]; return `${chips(d.plan.map((w, i) => `Week ${i + 1}: ${w[0]}`), s.week, 'week', 'Week')}<article class="chap"><div><h3 class="st">${t}</h3><h4>You are done when</h4><p>${done}</p></div><dl class="lrd">${days.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></article>`; },
  states: (d, s) => { const V = Object.keys(d.variants), S = Object.keys(d.states), v = V[s.vari], t = S[s.state]; return `<div class="lrc"><div><h4>Variant</h4>${chips(V, s.vari, 'vari', 'Variant')}</div><div><h4>State</h4>${chips(S, s.state, 'state', 'State')}</div></div><div class="trs lrs"><span class="lbt ${v.toLowerCase()} is-${t.toLowerCase()}" role="img" aria-label="${v} button, ${t.toLowerCase()}"><b>${v === 'Destructive' ? 'Delete task' : v === 'Secondary' ? 'Cancel' : 'Save task'}</b><i></i></span></div><div class="two"><div><h4>${v}</h4><p>${d.variants[v]}</p></div><div><h4>${t}</h4><p>${d.states[t]}</p></div></div>`; },
  check: (d, s) => { const n = d.check.reduce((a, c) => a + c[1].length, 0); let k = 0; return `<div class="d-bar"><p role="status">${s.done.size} of ${n} done</p><button type="button" class="chip" data-clear>Clear</button></div><div class="lrp"><i style="transform:scaleX(${s.done.size / n})"></i></div><div class="lrl">${d.check.map(([t, l]) => `<fieldset><legend>${t}</legend>${l.map((x) => { const i = k++; return `<label><input type="checkbox" data-tick="${i}"${s.done.has(i) ? ' checked' : ''}><span>${x}</span></label>`; }).join('')}</fieldset>`).join('')}</div>`; },
  quiz: (d, s) => { const n = d.quiz.length; if (s.q >= n) return `<div class="q-end"><h3 class="st">${s.score} of ${n}</h3><p class="lead">${s.score >= n - 1 ? 'Very good. You can explain this to someone else.' : s.score >= n / 2 ? 'Good. Go through the other tabs once and try again.' : 'Start with the first tab, then try again.'}</p><button type="button" class="btn" data-again><span>Try again</span></button></div>`;
    const [t, o, ok, why] = d.quiz[s.q], a = s.pick; return `<div class="d-bar"><p>Question ${s.q + 1} of ${n}</p><p>${s.score} right</p></div><h3 class="q-q">${t}</h3><div class="q-o">${o.map((x, i) => `<button type="button" data-pick="${i}" class="${a < 0 ? '' : i === ok ? 'right' : i === a ? 'wrong' : ''}"${a < 0 ? '' : ' disabled'}>${x}</button>`).join('')}</div><div class="d-bar foot lrf">${a < 0 ? '<p>Choose an answer.</p>' : `<p role="status">${a === ok ? 'Right.' : `The answer is “${o[ok]}”.`} ${why}</p><button type="button" class="btn" data-next><span>${s.q === n - 1 ? 'See the result' : 'Next question'}</span></button>`}</div>`; },
};
/** Everything as plain text, for the page that search engines read. */
export const words = (kind) => { const d = DATA[kind], A = (t, h) => `<section><h3>${t}</h3>${h}</section>`; return A(d.tabs.find((t) => t[0] === 'stages')[1], d.stages.map((s) => `<h4>${s.name}</h4><p>${s.line}</p><p>${s.a[1]} ${s.b[1]}</p><p>${s.key}</p>`).join('')) + (d.principles ? A('Principles', d.principles.map(([t, p]) => `<h4>${t}</h4><p>${p}</p>`).join('')) : '') + A(d.tabs.find((t) => t[0] === 'matrix')[1], VIEW.matrix(d)) + (d.chapters ? A('Brad Frost’s book, chapter by chapter', d.chapters.map(([t, p, l, n]) => `<h4>${t}</h4><p>${p}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul><p>${n}</p>`).join('')) : '') + (d.states ? A('Button states', Object.entries(d.states).map(([t, p]) => `<p><strong>${t}.</strong> ${p}</p>`).join('')) : '') + (d.plan ? A('30-day plan', d.plan.map(([, t, e, l], i) => `<h4>Week ${i + 1}: ${t}</h4><p>${e}</p><ul>${l.map(([a, b]) => `<li>${a}: ${b}</li>`).join('')}</ul>`).join('')) : '') + A('Checklist', d.check.map(([t, l]) => `<h4>${t}</h4><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')); };

/** host: the empty box. extra: { levels, tokens, wire } from books.js. */
export function learn(host, kind, click, extra = {}) {
  const d = extra.data || DATA[kind], s = { tab: d.tabs[0][0], stage: 0, chap: 0, week: 0, vari: 0, state: 0, q: 0, pick: -1, score: 0, done: new Set() }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  host.innerHTML = `<div class="lab"><div class="tabs m" role="tablist" aria-label="What to try">${d.tabs.map(([k, n], i) => `<button type="button" role="tab" id="lt-${k}" aria-controls="lp" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tab="${k}">${n}</button>`).join('')}</div><div class="panel" id="lp" role="tabpanel"></div></div>`;
  const box = host.querySelector('.panel'), tabs = [...host.querySelectorAll('[data-tab]')];
  const draw = (move, keep) => { const f = keep && document.activeElement?.closest?.('[data-tab],button,input'), key = f && box.contains(f) ? Object.entries(f.dataset)[0] : null;
    box.setAttribute('aria-labelledby', 'lt-' + s.tab); box.classList.toggle('plain', s.tab === 'tokens'); box.innerHTML = s.tab === 'tokens' ? extra.tokens : VIEW[s.tab](d, s, kind, extra); if (s.tab === 'tokens') extra.wire(box);
    if (key) box.querySelector(`[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true });
    if (move && !calm) box.firstElementChild?.parentElement.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); window.__refresh?.(); };
  const open = (k) => { s.tab = k; tabs.forEach((t) => { const on = t.dataset.tab === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }); draw(true); };
  host.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !host.contains(b)) return; const t = b.dataset;
    if (t.tab) { open(t.tab); return click(); }
    for (const k of ['stage', 'chap', 'week', 'vari', 'state']) if (t[k] !== undefined) { s[k] = +t[k]; draw(true, true); return click(); }
    if (t.pick !== undefined) { s.pick = +t.pick; if (s.pick === d.quiz[s.q][2]) s.score++; draw(); box.querySelector('[data-next]')?.focus({ preventScroll: true }); return click(); }
    if ('next' in t) { s.q++; s.pick = -1; draw(true); return click(); } if ('again' in t) { s.q = s.score = 0; s.pick = -1; draw(true); return click(); }
    if ('clear' in t) { s.done.clear(); draw(); return click(); }
    if ('copy' in t) navigator.clipboard.writeText(d.stages[s.stage].code).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); });
  host.addEventListener('change', (e) => { const i = e.target.dataset.tick; if (i === undefined) return; e.target.checked ? s.done.add(+i) : s.done.delete(+i); const n = box.querySelectorAll('[data-tick]').length; box.querySelector('[role=status]').textContent = `${s.done.size} of ${n} done`; box.querySelector('.lrp i').style.transform = `scaleX(${s.done.size / n})`; click(); });
  host.querySelector('.tabs').addEventListener('keydown', (e) => { const i = tabs.indexOf(e.target), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (i < 0 || n === undefined) return; e.preventDefault(); const t = tabs[(n + tabs.length) % tabs.length]; open(t.dataset.tab); t.focus(); });
  draw();
}
