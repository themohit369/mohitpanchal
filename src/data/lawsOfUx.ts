export type UxLawCategoryId = 'all' | 'see' | 'decide' | 'remember' | 'behave';

export interface UxLawCategory {
  id: UxLawCategoryId;
  label: string;
  blurb: string;
}

export interface UxLawItem {
  id: string;
  name: string;
  nameLines: [string, string];
  category: Exclude<UxLawCategoryId, 'all'>;
  plain: string;
  example: string;
  live: { label: string; url: string }[];
  designer: string;
  watchOut: string;
  credit: string;
  definition: string;
  demo:
    | 'proximity'
    | 'similarity'
    | 'commonregion'
    | 'vonrestorff'
    | 'fitts'
    | 'hick'
    | 'parkinson'
    | 'miller'
    | 'serial'
    | 'zeigarnik'
    | 'doherty'
    | 'postel'
    | 'visual';
  visual?:
    | 'pragnanz'
    | 'jakob'
    | 'goalgradient'
    | 'peakend'
    | 'pareto'
    | 'cognitiveload'
    | 'tesler'
    | 'occam'
    | 'aesthetic';
}

export const uxLawCategories: UxLawCategory[] = [
  { id: 'all', label: 'All laws', blurb: '' },
  {
    id: 'see',
    label: 'How we see',
    blurb: 'The eye groups, spots and simplifies before the brain even starts.',
  },
  {
    id: 'decide',
    label: 'How we decide',
    blurb: 'Choices, effort and time — why people click, wait, rush or give up.',
  },
  {
    id: 'remember',
    label: 'How we remember',
    blurb: 'Memory is small, leaky and biased toward beginnings, ends and unfinished things.',
  },
  {
    id: 'behave',
    label: 'Design principles',
    blurb: 'Rules for the product itself: be fast, be forgiving, keep complexity on your side.',
  },
];

export const uxLawsData: UxLawItem[] = [
  {
    id: 'proximity',
    name: 'Law of Proximity',
    nameLines: ['Law of', 'Proximity'],
    category: 'see',
    plain: 'Things that sit close together look like they belong together.',
    example:
      'On Airbnb, each listing is one tight card: the photo, the price, the dates and the star rating all sit together, so your brain reads them as one home, not four separate facts. Scroll the page and you never mix up which price belongs to which photo, because the grouping does the work. The card, not the labels, tells you what goes with what.',
    live: [
      {
        label: 'Airbnb listings — photo, price, dates and rating grouped in one card',
        url: 'https://www.airbnb.com/india/stays/vacation-homes',
      },
      {
        label: 'Amazon product page — price, options and delivery grouped together',
        url: 'https://www.amazon.com/',
      },
    ],
    designer:
      'Put labels close to the fields they belong to, and keep unrelated groups far apart. Spacing is meaning — you are grouping things whether you mean to or not.',
    watchOut: 'Even spacing everywhere — when every gap is the same, nothing looks grouped.',
    credit: 'Max Wertheimer and the Gestalt psychologists, 1923',
    definition: 'Objects that are near, or proximate to each other, tend to be grouped together.',
    demo: 'proximity',
  },
  {
    id: 'similarity',
    name: 'Law of Similarity',
    nameLines: ['Law of', 'Similarity'],
    category: 'see',
    plain: 'Things that look alike are treated as the same kind of thing.',
    example:
      'On Instagram, every Story is the same thing: a circle at the top of your feed. A coloured ring means “new story, tap to watch”; a grey ring means “already seen” — and because every circle looks the same, you understand the whole row in one glance without reading anything. Same look, same meaning, no learning needed.',
    live: [
      {
        label: 'Instagram Stories circles, explained',
        url: 'https://www.digitaltrends.com/phones/instagram-new-stories-feature/',
      },
      {
        label: 'How Instagram Stories work — rings mean a new story',
        url: 'https://onlysocial.io/instagram-stories-how-to-use-them-and-why-it-matters/',
      },
    ],
    designer:
      'Keep one style for one job: all links should look like links, all primary buttons like primary buttons. Change the look only when the meaning changes.',
    watchOut: 'Styling a plain label like a button. People will tap it and nothing will happen.',
    credit: 'Max Wertheimer and the Gestalt psychologists, 1923',
    definition:
      'The human eye tends to perceive similar elements as a complete picture, shape, or group, even if those elements are separated.',
    demo: 'similarity',
  },
  {
    id: 'common-region',
    name: 'Law of Common Region',
    nameLines: ['Law of', 'Common Region'],
    category: 'see',
    plain: 'Things inside the same boundary are read as a group, even if they are far apart.',
    example:
      'Trello puts every task inside a column — To Do, Doing, Done — and the column’s boundary does the grouping. A card in the “Done” column is finished even if it sits far from the other finished cards, because the box, not the distance, says what belongs together. Move a card to another column and its meaning changes instantly, without editing a word.',
    live: [
      {
        label: 'Trello’s own guide — boards, lists and cards',
        url: 'https://trello.com/en-AU/guide/trello-101',
      },
      {
        label: 'A Trello board template showing lists of cards',
        url: 'https://trello.com/templates/productivity/my-tasks-trello-2SRSLb4p',
      },
    ],
    designer:
      'Cards and panels are not decoration — they are how users know which price belongs to which product. A border can group things that spacing alone cannot.',
    watchOut: 'Boxes inside boxes inside boxes — too many containers become clutter of their own.',
    credit: 'Stephen Palmer, 1992',
    definition:
      'Elements tend to be perceived into groups if they are sharing an area with a clearly defined boundary.',
    demo: 'commonregion',
  },
  {
    id: 'pragnanz',
    name: 'Law of Prägnanz',
    nameLines: ['Law of', 'Prägnanz'],
    category: 'see',
    plain: 'Your brain turns complicated shapes into the simplest possible version.',
    example:
      'Mastercard’s logo is just two overlapping circles, red and yellow — and your brain reads it as one simple mark, not two circles plus an orange lens in the middle. It works so well that in 2019 Mastercard dropped its own name from the logo entirely; the two circles alone now say “Mastercard” everywhere from cards to shop signs. The simplest version of the shape won.',
    live: [
      {
        label: 'Pentagram’s Mastercard identity case study — two interlocking circles',
        url: 'https://www.pentagram.com/work/mastercard?setKey=3&exclude-slug=mastercard',
      },
      {
        label: 'Mastercard drops its name — the circles alone are the brand',
        url: 'https://newsroom.mastercard.com/news/press/2019/january/mastercard-evolves-its-brand-mark-by-dropping-its-name/',
      },
    ],
    designer:
      'Reduce clutter, simplify icons and group shapes cleanly. Every extra visual flourish is something the user’s eye has to resolve before it reads your message.',
    watchOut: 'Over-decorating simple marks until people stop recognising them quickly.',
    credit: 'Max Wertheimer and the Gestalt psychologists, 1923',
    definition:
      'People will perceive and interpret ambiguous or complex images as the simplest form possible, because it is the interpretation that requires the least cognitive effort of us.',
    demo: 'visual',
    visual: 'pragnanz',
  },
  {
    id: 'von-restorff',
    name: 'Von Restorff Effect',
    nameLines: ['Von Restorff', 'Effect'],
    category: 'see',
    plain: 'The one thing that looks different is the one thing everybody remembers.',
    example:
      'On an Amazon product page, everything is white, grey and small text — except one thing: the big orange “Buy Now” button. It is the only loud element on the page, so it is the first thing your eye finds and the one thing you remember after you leave. One different element beats ten bold ones.',
    live: [
      {
        label: 'Amazon product page — the orange Buy Now button',
        url: 'https://www.amazon.com/',
      },
      {
        label: 'How Amazon’s 1-Click / Buy Now button works',
        url: 'https://shoppingexplained.com/what-is-1-click-amazon',
      },
    ],
    designer:
      'Make the important action the odd one out — one bright "Pay" button among quiet grey ones. But if everything shouts, nothing stands out.',
    watchOut: 'Relying on colour alone to stand out. Add size or weight so everyone notices.',
    credit: 'Hedwig von Restorff, 1933',
    definition:
      'The Von Restorff effect, also known as The Isolation Effect, predicts that when multiple similar objects are present, the one that differs from the rest is most likely to be remembered.',
    demo: 'vonrestorff',
  },
  {
    id: 'fitts',
    name: "Fitts's Law",
    nameLines: ["Fitts's", 'Law'],
    category: 'decide',
    plain: 'Big, close things are fast to tap. Small, far things are slow.',
    example:
      'Google’s homepage is one giant search box, dead centre of a blank page — the biggest, closest target on the web. You cannot miss it, you cannot tap the wrong thing, and you are typing within a second of arriving. The most-used action on earth got the biggest, easiest target.',
    live: [
      { label: 'Google homepage — the huge centred search box', url: 'https://www.google.com' },
      {
        label: 'The 1998 Google homepage — one box, one job',
        url: 'https://designbycurio.com/learn/google-homepage-1998',
      },
    ],
    designer:
      'Make frequent actions big and near the thumb or cursor. Destructive actions can be smaller and further — a little friction there is a feature.',
    watchOut: 'Tiny close buttons in the far corner, or two important buttons squeezed side by side.',
    credit: 'Paul Fitts, 1954',
    definition:
      'The time to acquire a target is a function of the distance to and size of the target.',
    demo: 'fitts',
  },
  {
    id: 'hick',
    name: "Hick's Law",
    nameLines: ["Hick's", 'Law'],
    category: 'decide',
    plain:
      'The more choices you show, the longer people take to choose — and the more likely they walk away.',
    example:
      'In the late 1990s every portal — Yahoo, MSN, Lycos — crammed hundreds of links onto its homepage, and choosing anything took forever. Google put up one box and one job, and people chose in seconds; the single choice is why it won. Fewer options is not less service — it is a faster decision.',
    live: [
      { label: 'Google homepage — one box, one choice', url: 'https://www.google.com' },
      {
        label: 'Google offered “a single task and a single place to do it” while rivals shouted',
        url: 'https://designbycurio.com/learn/google-homepage-1998',
      },
    ],
    designer:
      'Cut choices, group the rest, and recommend a default. Every extra option is a small tax on every single user, every single time.',
    watchOut: 'Splitting a simple choice into many steps. That is slower, not faster.',
    credit: 'William Hick and Ray Hyman, 1952',
    definition:
      'The time it takes to make a decision increases with the number and complexity of choices.',
    demo: 'hick',
  },
  {
    id: 'jakob',
    name: "Jakob's Law",
    nameLines: ["Jakob's", 'Law'],
    category: 'decide',
    plain: 'People expect your product to work like every other product they already know.',
    example:
      'Amazon puts its logo top-left, the search bar across the top and the cart top-right — exactly where every other big store puts them. Nobody has to learn Amazon’s layout, because it is the layout everyone already knows from a hundred other sites. Familiar beats clever, every time.',
    live: [
      {
        label: 'Amazon homepage — logo, search, cart where you expect them',
        url: 'https://www.amazon.com/',
      },
      {
        label: 'Dribbble — checkout-flow shots showing the familiar pattern designers copy',
        url: 'https://dribbble.com/pixalchemy/shots',
      },
    ],
    designer:
      'Borrow familiar patterns shamelessly: cart icon top-right, logo top-left, magnifier for search. Spend your creativity on the product, not on re-teaching basics.',
    watchOut: 'A clever new navigation that people have to learn before they can use your product.',
    credit: 'Jakob Nielsen, 2000',
    definition:
      'Users spend most of their time on other sites. This means that users prefer your site to work the same way as all the other sites they already know.',
    demo: 'visual',
    visual: 'jakob',
  },
  {
    id: 'goal-gradient',
    name: 'Goal-Gradient Effect',
    nameLines: ['Goal-Gradient', 'Effect'],
    category: 'decide',
    plain: 'People speed up as they get closer to a goal.',
    example:
      'LinkedIn shows a “Profile Strength” meter that climbs from Beginner to All-Star as you add a photo, a headline and a few skills — and people who would never “fill in a form” will chase that last 10% to reach All-Star. Kickstarter does the same with a funding bar: pledges speed up sharply as a project nears 100%, because the finish line is in sight. Show the goal, and people run the last stretch.',
    live: [
      {
        label: 'LinkedIn’s Profile Strength meter, explained',
        url: 'https://goldengecko.app/playbooks/progress-bar-linkedin',
      },
      {
        label: 'Live Kickstarter campaigns with funding progress bars',
        url: 'https://epish.co/radar',
      },
    ],
    designer:
      'Show progress, and if you can, start it slightly ahead — "Step 2 of 5" motivates more than "Step 1 of 5". Never reset someone\'s progress silently.',
    watchOut:
      'Progress that goes backwards, like adding steps after people thought they were nearly done.',
    credit: 'Clark Hull, 1932',
    definition: 'The tendency to approach a goal increases with proximity to the goal.',
    demo: 'visual',
    visual: 'goalgradient',
  },
  {
    id: 'peak-end',
    name: 'Peak-End Rule',
    nameLines: ['Peak-End', 'Rule'],
    category: 'decide',
    plain:
      'People judge an experience by its most intense moment and by how it ended — not by the average.',
    example:
      'Finish a Duolingo lesson and the app erupts: Duo the owl dances, confetti falls and a big “Lesson complete!” fills the screen — and hitting a streak milestone turns Duo into a flaming phoenix. The lesson itself is ten minutes of drilling, but the last five seconds are a party, so you remember the whole thing as fun and come back tomorrow.',
    live: [
      {
        label: 'Duolingo’s “Lesson complete!” celebration with confetti',
        url: 'https://www.instagram.com/reel/DemkOLduSMG/',
      },
      {
        label: 'Duolingo’s streak-milestone phoenix animation, explained',
        url: 'https://www.aicssanimations.com/guides/success-animation-examples',
      },
    ],
    designer:
      'Design one peak moment (a delightful success state) and a clean ending (a good confirmation, an easy exit). The middle mostly takes care of itself.',
    watchOut:
      'Polishing the peak and forgetting errors. A bad moment can become the one people remember.',
    credit: 'Daniel Kahneman and colleagues, 1993',
    definition:
      'People judge an experience largely based on how they felt at its peak and at its end, rather than the total sum or average of every moment of the experience.',
    demo: 'visual',
    visual: 'peakend',
  },
  {
    id: 'parkinson',
    name: "Parkinson's Law",
    nameLines: ["Parkinson's", 'Law'],
    category: 'decide',
    plain: 'Work expands to fill the time given for it.',
    example:
      'Booking.com tells you “Only 2 rooms left at this price” and puts a countdown on the special rate — suddenly a decision you would have pondered for a week gets made in ten minutes. Amazon’s Lightning Deals do the same with a 4–6 hour timer and a “claimed” percentage that ticks up live. Give the task a hard edge and the work shrinks to fit it.',
    live: [
      {
        label: 'Booking.com “Only 2 rooms left” + Amazon Lightning Deals timer',
        url: 'https://www.heartly.io/blog/scarcity-marketing-examples',
      },
      {
        label: 'Booking.com scarcity cues and Amazon Lightning Deals countdown',
        url: 'https://cxl.com/blog/scarcity-examples/',
      },
    ],
    designer:
      'Deadlines and constraints are design tools: time-boxed trials, "offer ends tonight", short forms with an end in sight. Open-ended tasks drift; bounded ones finish.',
    watchOut: 'Countdown timers that pressure people. Quick should feel easy, not rushed.',
    credit: 'Cyril Northcote Parkinson, 1955',
    definition: 'Any task will inflate until all of the available time is spent.',
    demo: 'parkinson',
  },
  {
    id: 'pareto',
    name: 'Pareto Principle',
    nameLines: ['Pareto', 'Principle'],
    category: 'decide',
    plain: 'About 80% of effects come from about 20% of causes.',
    example:
      'Microsoft looked at its crash reports and found that about 20% of the bugs caused 80% of all Windows and Office crashes — and a tiny 1% of bugs caused half of all errors. By fixing just that top slice first, Microsoft wiped out most crashes without fixing everything. Find the few causes behind most of the pain, and fix those.',
    live: [
      {
        label: 'Microsoft’s crash data — fixing 20% of bugs solves 80% of issues',
        url: 'https://blog.codinghorror.com/are-your-exceptions-silent/',
      },
      {
        label: 'Ballmer’s 2002 memo — 20% of bugs, 80% of errors',
        url: 'https://www.orderfactory.com/articles/pareto-principle-in-software.html',
      },
    ],
    designer:
      'Find the 20% of features your users live in and make those flawless. The long tail can be merely fine — your polish budget cannot cover everything equally.',
    watchOut:
      'Ignoring the other 20% of people entirely, like those who rely on accessibility features.',
    credit: 'Vilfredo Pareto, 1896',
    definition:
      'The Pareto principle states that, for many events, roughly 80% of the effects come from 20% of the causes.',
    demo: 'visual',
    visual: 'pareto',
  },
  {
    id: 'miller',
    name: "Miller's Law",
    nameLines: ["Miller's", 'Law'],
    category: 'remember',
    plain: 'An average person can hold about 7 things (plus or minus 2) in their head at once.',
    example:
      'When you sign in to a new Apple device, Apple shows you a six-digit code on your trusted phone — six digits, because that is about as much as you can hold in your head while you glance from one screen to the other and type. A 12-digit code would fall apart mid-way; six fits in working memory. That is why codes, PINs and OTPs are almost always 4 to 6 digits, never 12.',
    live: [
      {
        label: 'Apple support — the six-digit verification code',
        url: 'https://support.apple.com/en-gw/guide/iphone/iphd709a3c46/27/ios/27',
      },
      {
        label: 'How Apple’s two-factor six-digit code works',
        url: 'https://www.macrumors.com/how-to/apple-id-two-factor-authentication/',
      },
    ],
    designer:
      'Never make users hold information in their head: show the order total on the payment page, the name on the transfer screen. Chunk long numbers and lists into groups of 3–4.',
    watchOut: 'Treating seven as a hard rule for menu lengths. The point is memory, not counting.',
    credit: 'George A. Miller, 1956',
    definition: 'The average person can only keep 7 (plus or minus 2) items in their working memory.',
    demo: 'miller',
  },
  {
    id: 'serial-position',
    name: 'Serial Position Effect',
    nameLines: ['Serial Position', 'Effect'],
    category: 'remember',
    plain:
      'In any list, people best remember the first few and the last few items. The middle is a blur.',
    example:
      'Netflix publishes a Top 10 list every week, and the title at No. 1 gets by far the most views — not just because it is the best, but because it is first. The last slot gets a bump too, while the middle of the list blurs together. First and last are remembered; the middle is where things go to be forgotten.',
    live: [
      {
        label: 'Netflix’s official Top 10 ranked list with weekly views',
        url: 'https://www.newsunc.com/hub/netflix-top10/',
      },
      {
        label: 'This week’s Netflix Top 10 — No. 1 dominates',
        url: 'https://www.filmibeat.com/photo-gallery/netflix-top-10-steps-guarding-stars-and-the-mosquito-bowl-111656.html',
      },
    ],
    designer:
      'Put your most important actions at the start or end of menus and lists — never bury the key option in position 6 of 9.',
    watchOut: 'Burying the key action in the middle of a long list of options.',
    credit: 'Hermann Ebbinghaus, 1885',
    definition:
      'Users have a propensity to best remember the first and last items in a series.',
    demo: 'serial',
  },
  {
    id: 'zeigarnik',
    name: 'Zeigarnik Effect',
    nameLines: ['Zeigarnik', 'Effect'],
    category: 'remember',
    plain: 'Unfinished tasks stick in the mind far more than finished ones.',
    example:
      'Netflix keeps everything you started but didn’t finish in a “Continue Watching” row at the very top of your home screen, each with a progress bar showing how little is left. That unfinished episode nags at you far more than any finished show — so you press play just to close the loop. An unfinished task is a reminder that never switches off.',
    live: [
      {
        label: 'Netflix’s Continue Watching row — unfinished titles stay on top',
        url: 'https://www.idownloadblog.com/2022/02/02/netflix-continue-watching-remove-tutorial/',
      },
      {
        label: 'Why Netflix keeps unfinished shows in Continue Watching',
        url: 'https://collider.com/netflix-continue-watching-removal-feature/',
      },
    ],
    designer:
      'Progress indicators, "complete your profile" reminders and saved drafts all pull on this thread. Use it to help people resume — not to nag them forever.',
    watchOut: 'Fake progress bars that never finish. People notice, and stop trusting them.',
    credit: 'Bluma Zeigarnik, 1927',
    definition: 'People remember uncompleted or interrupted tasks better than completed tasks.',
    demo: 'zeigarnik',
  },
  {
    id: 'cognitive-load',
    name: 'Cognitive Load',
    nameLines: ['Cognitive', 'Load'],
    category: 'remember',
    plain:
      'The brain has a small working desk. Pile too much on it and things start falling off.',
    example:
      'Stripe Checkout is one page with one job: your card details, Apple Pay or Google Pay, and a Pay button — no account to create, no upsells, no sidebar full of links. The same payment that used to be a five-page form is now a single calm screen, because every extra field was spending the buyer’s attention. One idea per screen, and the brain stays free to decide.',
    live: [
      { label: 'Stripe Checkout — one page, one job', url: 'https://stripe.com/en-cz/payments/checkout' },
      {
        label: 'Behance — Zomato app redesign: cutting clutter and visual noise',
        url: 'https://www.behance.net/gallery/229921199/Zomato-App-UIUX-Redesign-Case-Study',
      },
    ],
    designer:
      "One idea per screen section, generous grouping, plain words. Every element on the page spends some of the user's mental budget — charge rent accordingly.",
    watchOut: 'Hiding what people need to save space. Less clutter, not less information.',
    credit: 'John Sweller, 1988',
    definition:
      'The amount of mental resources needed to understand and interact with an interface.',
    demo: 'visual',
    visual: 'cognitiveload',
  },
  {
    id: 'doherty',
    name: 'Doherty Threshold',
    nameLines: ['Doherty', 'Threshold'],
    category: 'behave',
    plain:
      'When a system responds within about 400 milliseconds, people stay in flow. Slower, and attention starts leaking.',
    example:
      'Amazon ran an experiment: delaying its pages by just 100 milliseconds cost 1% of sales — a tenth of a second, worth hundreds of millions. Google learned the same lesson and made search show results as you type, in under 400 milliseconds, so it feels like a conversation instead of a queue. Under 400ms you stay in flow; over it, your attention starts leaking away.',
    live: [
      {
        label: 'Amazon — every 100ms of delay cost 1% of sales',
        url: 'https://www.conductor.com/academy/page-speed-resources/faq/amazon-page-speed-study/',
      },
      {
        label: 'The Amazon 100ms study, sourced',
        url: 'https://latencycost.com/amazon-100ms-latency-study',
      },
    ],
    designer:
      'Respond fast, or fake it honestly: instant button feedback, skeleton screens, progress for anything long. Under 400ms feels like a conversation; over it feels like a queue.',
    watchOut: 'Spinners for everything. Show the result early, or a skeleton of it.',
    credit: 'Walter Doherty and Ahrvind Thadani, 1982',
    definition:
      'Productivity soars when a computer and its users interact at a pace (<400ms) that ensures that neither has to wait on the other.',
    demo: 'doherty',
  },
  {
    id: 'postel',
    name: "Postel's Law",
    nameLines: ["Postel's", 'Law'],
    category: 'behave',
    plain: 'Be strict in what you send out, and generous in what you accept from others.',
    example:
      'Type john.smith@gmail.com or johnsmith@gmail.com and Gmail delivers both to the same inbox — it quietly ignores the dots instead of bouncing your mail as “address not found”. Google accepts the messy, human version of what you typed and sorts it out itself, rather than punishing you for a full stop. Be strict in what you send, generous in what you accept.',
    live: [
      {
        label: 'Google support — “Dots don’t matter in Gmail addresses”',
        url: 'https://support.google.com/mail/answer/7436150',
      },
      {
        label: 'The Gmail dot trick, explained',
        url: 'https://tomba.io/blog/gmail-dot-trick-email-verification',
      },
    ],
    designer:
      'Accept dates typed as 12/01/27, 12-01-2027 or "12 Jan 2027" — quietly fix them yourself. Rejecting a user for formatting is the product failing, not the user.',
    watchOut: 'Error messages for harmless differences, like a space in a card number.',
    credit: 'Jon Postel, 1980',
    definition: 'Be liberal in what you accept, and conservative in what you send.',
    demo: 'postel',
  },
  {
    id: 'tesler',
    name: "Tesler's Law",
    nameLines: ["Tesler's", 'Law'],
    category: 'behave',
    plain: 'Complexity cannot be destroyed — it can only be moved. Someone always has to carry it.',
    example:
      'Tap the shutter on an iPhone and the phone does the focusing, the exposure, the HDR and the depth blur — a hundred decisions made for you in one tap. All that complexity still exists; it just lives inside the device now, not on your screen. The camera did not get simpler — the complexity moved from your hands to Apple’s engineers.',
    live: [
      { label: 'iPhone — one tap, the phone handles the rest', url: 'https://www.apple.com/iphone/' },
      {
        label: 'Google search — one box; the complexity of ranking the web lives on Google’s side',
        url: 'https://www.google.com',
      },
    ],
    designer:
      'Every simplification for the user is work moved onto your team and your system. That is the correct direction — just budget for it honestly.',
    watchOut: 'Hiding the complexity where the user cannot reach it — it has to live somewhere.',
    credit: 'Larry Tesler',
    definition:
      'Tesler’s Law, also known as The Law of Conservation of Complexity, states that for any system there is a certain amount of complexity which cannot be reduced.',
    demo: 'visual',
    visual: 'tesler',
  },
  {
    id: 'occam',
    name: "Occam's Razor",
    nameLines: ["Occam's", 'Razor'],
    category: 'behave',
    plain:
      'Between two explanations or solutions that work equally well, the simpler one is usually right.',
    example:
      'Craigslist is a plain white page of blue text links, essentially unchanged since the 1990s — no photos, no shadows, no redesign — and it is still one of the most-used classifieds sites on the internet. It does one job, finding things near you, and it never added a feature that didn’t serve that job. The simplest thing that works is usually the right thing.',
    live: [
      {
        label: 'Craigslist — the plain-HTML homepage, unchanged since 1995',
        url: 'https://designbycurio.com/learn/craigslist-plain-html-1995',
      },
      {
        label: 'Three decades, same design — and it still works',
        url: 'https://medium.com/@wincyrajan/welcome-to-the-wild-unchanged-world-of-craigslist-the-grandpa-of-the-internet-that-refuses-to-263b010171f1',
      },
    ],
    designer:
      'Before adding a feature, a step or a setting, ask whether removing something solves the problem. The best interface decision is often a deletion.',
    watchOut:
      'Simple for you, hard for them. Simplicity is judged by the person using it.',
    credit: "William of Ockham, 14th century",
    definition:
      'Among competing hypotheses that predict equally well, the one with the fewest assumptions should be selected.',
    demo: 'visual',
    visual: 'occam',
  },
  {
    id: 'aesthetic-usability',
    name: 'Aesthetic–Usability Effect',
    nameLines: ['Aesthetic–', 'Usability Effect'],
    category: 'behave',
    plain: 'People believe beautiful products work better — and forgive their small faults.',
    example:
      'People rate the iPhone as easier to use than plainer phones with the same features, and they forgive its quirks — a beautiful product gets its small faults forgiven, an ugly one gets blamed even when it works. That is why Apple polishes every pixel: the polish is not vanity, it buys patience. Beautiful does not just look better; it is perceived as working better.',
    live: [
      { label: 'iPhone — Apple’s polished design', url: 'https://www.apple.com/iphone/' },
      {
        label: 'Behance — Unplugify redesign: friendly polish keeps people using a screen-time app',
        url: 'https://www.behance.net/gallery/257405735/Unplugify-Screen-Time-Mobile-App-UXUI-Redesign',
      },
    ],
    designer:
      'Polish is not vanity — it buys patience. A beautiful product gets its errors forgiven; an ugly one gets blamed even when it works.',
    watchOut:
      'Testers who love the look may not mention what confused them. Watch what they do, not just what they say.',
    credit: 'Masaaki Kurosu and Kaori Kashimura, 1995',
    definition:
      'Users often perceive aesthetically pleasing design as design that’s more usable.',
    demo: 'visual',
    visual: 'aesthetic',
  },
];
