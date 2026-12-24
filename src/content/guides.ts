import type { Guides } from "./types";

/** Text for the Laws of UX and Atomic Design pages. */
export const guides: Guides = {
  "laws": [
    {
      "id": "proximity",
      "name": "Law of Proximity",
      "category": "see",
      "plain": "Things that sit close together look like they belong together.",
      "example": "On Airbnb, each listing is one tight card: the photo, the price, the dates and the star rating all sit together, so your brain reads them as one home, not four separate facts. Scroll the page and you never mix up which price belongs to which photo, because the grouping does the work. The card, not the labels, tells you what goes with what.",
      "live": [
        {
          "label": "Airbnb listings — photo, price, dates and rating grouped in one card",
          "url": "https://www.airbnb.com/india/stays/vacation-homes"
        },
        {
          "label": "Amazon product page — price, options and delivery grouped together",
          "url": "https://www.amazon.com/"
        }
      ],
      "designer": "Put labels close to the fields they belong to, and keep unrelated groups far apart. Spacing is meaning — you are grouping things whether you mean to or not.",
      "watchOut": "Even spacing everywhere — when every gap is the same, nothing looks grouped.",
      "definition": "Objects that are near, or proximate to each other, tend to be grouped together.",
      "credit": "Max Wertheimer and the Gestalt psychologists, 1923",
      "demo": "proximity"
    },
    {
      "id": "similarity",
      "name": "Law of Similarity",
      "category": "see",
      "plain": "Things that look alike are treated as the same kind of thing.",
      "example": "On Instagram, every Story is the same thing: a circle at the top of your feed. A coloured ring means “new story, tap to watch”; a grey ring means “already seen” — and because every circle looks the same, you understand the whole row in one glance without reading anything. Same look, same meaning, no learning needed.",
      "live": [
        {
          "label": "Instagram Stories circles, explained",
          "url": "https://www.digitaltrends.com/phones/instagram-new-stories-feature/"
        },
        {
          "label": "How Instagram Stories work — rings mean a new story",
          "url": "https://onlysocial.io/instagram-stories-how-to-use-them-and-why-it-matters/"
        }
      ],
      "designer": "Keep one style for one job: all links should look like links, all primary buttons like primary buttons. Change the look only when the meaning changes.",
      "watchOut": "Styling a plain label like a button. People will tap it and nothing will happen.",
      "definition": "The human eye tends to perceive similar elements as a complete picture, shape, or group, even if those elements are separated.",
      "credit": "Max Wertheimer and the Gestalt psychologists, 1923",
      "demo": "similarity"
    },
    {
      "id": "common-region",
      "name": "Law of Common Region",
      "category": "see",
      "plain": "Things inside the same boundary are read as a group, even if they are far apart.",
      "example": "Trello puts every task inside a column — To Do, Doing, Done — and the column’s boundary does the grouping. A card in the “Done” column is finished even if it sits far from the other finished cards, because the box, not the distance, says what belongs together. Move a card to another column and its meaning changes instantly, without editing a word.",
      "live": [
        {
          "label": "Trello’s own guide — boards, lists and cards",
          "url": "https://trello.com/en-AU/guide/trello-101"
        },
        {
          "label": "A Trello board template showing lists of cards",
          "url": "https://trello.com/templates/productivity/my-tasks-trello-2SRSLb4p"
        }
      ],
      "designer": "Cards and panels are not decoration — they are how users know which price belongs to which product. A border can group things that spacing alone cannot.",
      "watchOut": "Boxes inside boxes inside boxes — too many containers become clutter of their own.",
      "definition": "Elements tend to be perceived into groups if they are sharing an area with a clearly defined boundary.",
      "credit": "Stephen Palmer, 1992",
      "demo": "commonregion"
    },
    {
      "id": "pragnanz",
      "name": "Law of Prägnanz",
      "category": "see",
      "plain": "Your brain turns complicated shapes into the simplest possible version.",
      "example": "Mastercard’s logo is just two overlapping circles, red and yellow — and your brain reads it as one simple mark, not two circles plus an orange lens in the middle. It works so well that in 2019 Mastercard dropped its own name from the logo entirely; the two circles alone now say “Mastercard” everywhere from cards to shop signs. The simplest version of the shape won.",
      "live": [
        {
          "label": "Pentagram’s Mastercard identity case study — two interlocking circles",
          "url": "https://www.pentagram.com/work/mastercard?setKey=3&exclude-slug=mastercard"
        },
        {
          "label": "Mastercard drops its name — the circles alone are the brand",
          "url": "https://newsroom.mastercard.com/news/press/2019/january/mastercard-evolves-its-brand-mark-by-dropping-its-name/"
        }
      ],
      "designer": "Reduce clutter, simplify icons and group shapes cleanly. Every extra visual flourish is something the user’s eye has to resolve before it reads your message.",
      "watchOut": "Over-decorating simple marks until people stop recognising them quickly.",
      "definition": "People will perceive and interpret ambiguous or complex images as the simplest form possible, because it is the interpretation that requires the least cognitive effort of us.",
      "credit": "Max Wertheimer and the Gestalt psychologists, 1923",
      "demo": "visual",
      "visual": "pragnanz"
    },
    {
      "id": "von-restorff",
      "name": "Von Restorff Effect",
      "category": "see",
      "plain": "The one thing that looks different is the one thing everybody remembers.",
      "example": "On an Amazon product page, everything is white, grey and small text — except one thing: the big orange “Buy Now” button. It is the only loud element on the page, so it is the first thing your eye finds and the one thing you remember after you leave. One different element beats ten bold ones.",
      "live": [
        {
          "label": "Amazon product page — the orange Buy Now button",
          "url": "https://www.amazon.com/"
        },
        {
          "label": "How Amazon’s 1-Click / Buy Now button works",
          "url": "https://shoppingexplained.com/what-is-1-click-amazon"
        }
      ],
      "designer": "Make the important action the odd one out — one bright \"Pay\" button among quiet grey ones. But if everything shouts, nothing stands out.",
      "watchOut": "Relying on colour alone to stand out. Add size or weight so everyone notices.",
      "definition": "The Von Restorff effect, also known as The Isolation Effect, predicts that when multiple similar objects are present, the one that differs from the rest is most likely to be remembered.",
      "credit": "Hedwig von Restorff, 1933",
      "demo": "vonrestorff"
    },
    {
      "id": "fitts",
      "name": "Fitts's Law",
      "category": "decide",
      "plain": "Big, close things are fast to tap. Small, far things are slow.",
      "example": "Google’s homepage is one giant search box, dead centre of a blank page — the biggest, closest target on the web. You cannot miss it, you cannot tap the wrong thing, and you are typing within a second of arriving. The most-used action on earth got the biggest, easiest target.",
      "live": [
        {
          "label": "Google homepage — the huge centred search box",
          "url": "https://www.google.com"
        },
        {
          "label": "The 1998 Google homepage — one box, one job",
          "url": "https://designbycurio.com/learn/google-homepage-1998"
        }
      ],
      "designer": "Make frequent actions big and near the thumb or cursor. Destructive actions can be smaller and further — a little friction there is a feature.",
      "watchOut": "Tiny close buttons in the far corner, or two important buttons squeezed side by side.",
      "definition": "The time to acquire a target is a function of the distance to and size of the target.",
      "credit": "Paul Fitts, 1954",
      "demo": "fitts"
    },
    {
      "id": "hick",
      "name": "Hick's Law",
      "category": "decide",
      "plain": "The more choices you show, the longer people take to choose — and the more likely they walk away.",
      "example": "In the late 1990s every portal — Yahoo, MSN, Lycos — crammed hundreds of links onto its homepage, and choosing anything took forever. Google put up one box and one job, and people chose in seconds; the single choice is why it won. Fewer options is not less service — it is a faster decision.",
      "live": [
        {
          "label": "Google homepage — one box, one choice",
          "url": "https://www.google.com"
        },
        {
          "label": "Google offered “a single task and a single place to do it” while rivals shouted",
          "url": "https://designbycurio.com/learn/google-homepage-1998"
        }
      ],
      "designer": "Cut choices, group the rest, and recommend a default. Every extra option is a small tax on every single user, every single time.",
      "watchOut": "Splitting a simple choice into many steps. That is slower, not faster.",
      "definition": "The time it takes to make a decision increases with the number and complexity of choices.",
      "credit": "William Hick and Ray Hyman, 1952",
      "demo": "hick"
    },
    {
      "id": "jakob",
      "name": "Jakob's Law",
      "category": "decide",
      "plain": "People expect your product to work like every other product they already know.",
      "example": "Amazon puts its logo top-left, the search bar across the top and the cart top-right — exactly where every other big store puts them. Nobody has to learn Amazon’s layout, because it is the layout everyone already knows from a hundred other sites. Familiar beats clever, every time.",
      "live": [
        {
          "label": "Amazon homepage — logo, search, cart where you expect them",
          "url": "https://www.amazon.com/"
        },
        {
          "label": "Dribbble — checkout-flow shots showing the familiar pattern designers copy",
          "url": "https://dribbble.com/pixalchemy/shots"
        }
      ],
      "designer": "Borrow familiar patterns shamelessly: cart icon top-right, logo top-left, magnifier for search. Spend your creativity on the product, not on re-teaching basics.",
      "watchOut": "A clever new navigation that people have to learn before they can use your product.",
      "definition": "Users spend most of their time on other sites. This means that users prefer your site to work the same way as all the other sites they already know.",
      "credit": "Jakob Nielsen, 2000",
      "demo": "visual",
      "visual": "jakob"
    },
    {
      "id": "goal-gradient",
      "name": "Goal-Gradient Effect",
      "category": "decide",
      "plain": "People speed up as they get closer to a goal.",
      "example": "LinkedIn shows a “Profile Strength” meter that climbs from Beginner to All-Star as you add a photo, a headline and a few skills — and people who would never “fill in a form” will chase that last 10% to reach All-Star. Kickstarter does the same with a funding bar: pledges speed up sharply as a project nears 100%, because the finish line is in sight. Show the goal, and people run the last stretch.",
      "live": [
        {
          "label": "LinkedIn’s Profile Strength meter, explained",
          "url": "https://goldengecko.app/playbooks/progress-bar-linkedin"
        },
        {
          "label": "Live Kickstarter campaigns with funding progress bars",
          "url": "https://epish.co/radar"
        }
      ],
      "designer": "Show progress, and if you can, start it slightly ahead — \"Step 2 of 5\" motivates more than \"Step 1 of 5\". Never reset someone's progress silently.",
      "watchOut": "Progress that goes backwards, like adding steps after people thought they were nearly done.",
      "definition": "The tendency to approach a goal increases with proximity to the goal.",
      "credit": "Clark Hull, 1932",
      "demo": "visual",
      "visual": "goalgradient"
    },
    {
      "id": "peak-end",
      "name": "Peak-End Rule",
      "category": "decide",
      "plain": "People judge an experience by its most intense moment and by how it ended — not by the average.",
      "example": "Finish a Duolingo lesson and the app erupts: Duo the owl dances, confetti falls and a big “Lesson complete!” fills the screen — and hitting a streak milestone turns Duo into a flaming phoenix. The lesson itself is ten minutes of drilling, but the last five seconds are a party, so you remember the whole thing as fun and come back tomorrow.",
      "live": [
        {
          "label": "Duolingo’s “Lesson complete!” celebration with confetti",
          "url": "https://www.instagram.com/reel/DemkOLduSMG/"
        },
        {
          "label": "Duolingo’s streak-milestone phoenix animation, explained",
          "url": "https://www.aicssanimations.com/guides/success-animation-examples"
        }
      ],
      "designer": "Design one peak moment (a delightful success state) and a clean ending (a good confirmation, an easy exit). The middle mostly takes care of itself.",
      "watchOut": "Polishing the peak and forgetting errors. A bad moment can become the one people remember.",
      "definition": "People judge an experience largely based on how they felt at its peak and at its end, rather than the total sum or average of every moment of the experience.",
      "credit": "Daniel Kahneman and colleagues, 1993",
      "demo": "visual",
      "visual": "peakend"
    },
    {
      "id": "parkinson",
      "name": "Parkinson's Law",
      "category": "decide",
      "plain": "Work expands to fill the time given for it.",
      "example": "Booking.com tells you “Only 2 rooms left at this price” and puts a countdown on the special rate — suddenly a decision you would have pondered for a week gets made in ten minutes. Amazon’s Lightning Deals do the same with a 4–6 hour timer and a “claimed” percentage that ticks up live. Give the task a hard edge and the work shrinks to fit it.",
      "live": [
        {
          "label": "Booking.com “Only 2 rooms left” + Amazon Lightning Deals timer",
          "url": "https://www.heartly.io/blog/scarcity-marketing-examples"
        },
        {
          "label": "Booking.com scarcity cues and Amazon Lightning Deals countdown",
          "url": "https://cxl.com/blog/scarcity-examples/"
        }
      ],
      "designer": "Deadlines and constraints are design tools: time-boxed trials, \"offer ends tonight\", short forms with an end in sight. Open-ended tasks drift; bounded ones finish.",
      "watchOut": "Countdown timers that pressure people. Quick should feel easy, not rushed.",
      "definition": "Any task will inflate until all of the available time is spent.",
      "credit": "Cyril Northcote Parkinson, 1955",
      "demo": "parkinson"
    },
    {
      "id": "pareto",
      "name": "Pareto Principle",
      "category": "decide",
      "plain": "About 80% of effects come from about 20% of causes.",
      "example": "Microsoft looked at its crash reports and found that about 20% of the bugs caused 80% of all Windows and Office crashes — and a tiny 1% of bugs caused half of all errors. By fixing just that top slice first, Microsoft wiped out most crashes without fixing everything. Find the few causes behind most of the pain, and fix those.",
      "live": [
        {
          "label": "Microsoft’s crash data — fixing 20% of bugs solves 80% of issues",
          "url": "https://blog.codinghorror.com/are-your-exceptions-silent/"
        },
        {
          "label": "Ballmer’s 2002 memo — 20% of bugs, 80% of errors",
          "url": "https://www.orderfactory.com/articles/pareto-principle-in-software.html"
        }
      ],
      "designer": "Find the 20% of features your users live in and make those flawless. The long tail can be merely fine — your polish budget cannot cover everything equally.",
      "watchOut": "Ignoring the other 20% of people entirely, like those who rely on accessibility features.",
      "definition": "The Pareto principle states that, for many events, roughly 80% of the effects come from 20% of the causes.",
      "credit": "Vilfredo Pareto, 1896",
      "demo": "visual",
      "visual": "pareto"
    },
    {
      "id": "miller",
      "name": "Miller's Law",
      "category": "remember",
      "plain": "An average person can hold about 7 things (plus or minus 2) in their head at once.",
      "example": "When you sign in to a new Apple device, Apple shows you a six-digit code on your trusted phone — six digits, because that is about as much as you can hold in your head while you glance from one screen to the other and type. A 12-digit code would fall apart mid-way; six fits in working memory. That is why codes, PINs and OTPs are almost always 4 to 6 digits, never 12.",
      "live": [
        {
          "label": "Apple support — the six-digit verification code",
          "url": "https://support.apple.com/en-gw/guide/iphone/iphd709a3c46/27/ios/27"
        },
        {
          "label": "How Apple’s two-factor six-digit code works",
          "url": "https://www.macrumors.com/how-to/apple-id-two-factor-authentication/"
        }
      ],
      "designer": "Never make users hold information in their head: show the order total on the payment page, the name on the transfer screen. Chunk long numbers and lists into groups of 3–4.",
      "watchOut": "Treating seven as a hard rule for menu lengths. The point is memory, not counting.",
      "definition": "The average person can only keep 7 (plus or minus 2) items in their working memory.",
      "credit": "George A. Miller, 1956",
      "demo": "miller"
    },
    {
      "id": "serial-position",
      "name": "Serial Position Effect",
      "category": "remember",
      "plain": "In any list, people best remember the first few and the last few items. The middle is a blur.",
      "example": "Netflix publishes a Top 10 list every week, and the title at No. 1 gets by far the most views — not just because it is the best, but because it is first. The last slot gets a bump too, while the middle of the list blurs together. First and last are remembered; the middle is where things go to be forgotten.",
      "live": [
        {
          "label": "Netflix’s official Top 10 ranked list with weekly views",
          "url": "https://www.newsunc.com/hub/netflix-top10/"
        },
        {
          "label": "This week’s Netflix Top 10 — No. 1 dominates",
          "url": "https://www.filmibeat.com/photo-gallery/netflix-top-10-steps-guarding-stars-and-the-mosquito-bowl-111656.html"
        }
      ],
      "designer": "Put your most important actions at the start or end of menus and lists — never bury the key option in position 6 of 9.",
      "watchOut": "Burying the key action in the middle of a long list of options.",
      "definition": "Users have a propensity to best remember the first and last items in a series.",
      "credit": "Hermann Ebbinghaus, 1885",
      "demo": "serial"
    },
    {
      "id": "zeigarnik",
      "name": "Zeigarnik Effect",
      "category": "remember",
      "plain": "Unfinished tasks stick in the mind far more than finished ones.",
      "example": "Netflix keeps everything you started but didn’t finish in a “Continue Watching” row at the very top of your home screen, each with a progress bar showing how little is left. That unfinished episode nags at you far more than any finished show — so you press play just to close the loop. An unfinished task is a reminder that never switches off.",
      "live": [
        {
          "label": "Netflix’s Continue Watching row — unfinished titles stay on top",
          "url": "https://www.idownloadblog.com/2022/02/02/netflix-continue-watching-remove-tutorial/"
        },
        {
          "label": "Why Netflix keeps unfinished shows in Continue Watching",
          "url": "https://collider.com/netflix-continue-watching-removal-feature/"
        }
      ],
      "designer": "Progress indicators, \"complete your profile\" reminders and saved drafts all pull on this thread. Use it to help people resume — not to nag them forever.",
      "watchOut": "Fake progress bars that never finish. People notice, and stop trusting them.",
      "definition": "People remember uncompleted or interrupted tasks better than completed tasks.",
      "credit": "Bluma Zeigarnik, 1927",
      "demo": "zeigarnik"
    },
    {
      "id": "cognitive-load",
      "name": "Cognitive Load",
      "category": "remember",
      "plain": "The brain has a small working desk. Pile too much on it and things start falling off.",
      "example": "Stripe Checkout is one page with one job: your card details, Apple Pay or Google Pay, and a Pay button — no account to create, no upsells, no sidebar full of links. The same payment that used to be a five-page form is now a single calm screen, because every extra field was spending the buyer’s attention. One idea per screen, and the brain stays free to decide.",
      "live": [
        {
          "label": "Stripe Checkout — one page, one job",
          "url": "https://stripe.com/en-cz/payments/checkout"
        },
        {
          "label": "Behance — Zomato app redesign: cutting clutter and visual noise",
          "url": "https://www.behance.net/gallery/229921199/Zomato-App-UIUX-Redesign-Case-Study"
        }
      ],
      "designer": "One idea per screen section, generous grouping, plain words. Every element on the page spends some of the user's mental budget — charge rent accordingly.",
      "watchOut": "Hiding what people need to save space. Less clutter, not less information.",
      "definition": "The amount of mental resources needed to understand and interact with an interface.",
      "credit": "John Sweller, 1988",
      "demo": "visual",
      "visual": "cognitiveload"
    },
    {
      "id": "doherty",
      "name": "Doherty Threshold",
      "category": "behave",
      "plain": "When a system responds within about 400 milliseconds, people stay in flow. Slower, and attention starts leaking.",
      "example": "Amazon ran an experiment: delaying its pages by just 100 milliseconds cost 1% of sales — a tenth of a second, worth hundreds of millions. Google learned the same lesson and made search show results as you type, in under 400 milliseconds, so it feels like a conversation instead of a queue. Under 400ms you stay in flow; over it, your attention starts leaking away.",
      "live": [
        {
          "label": "Amazon — every 100ms of delay cost 1% of sales",
          "url": "https://www.conductor.com/academy/page-speed-resources/faq/amazon-page-speed-study/"
        },
        {
          "label": "The Amazon 100ms study, sourced",
          "url": "https://latencycost.com/amazon-100ms-latency-study"
        }
      ],
      "designer": "Respond fast, or fake it honestly: instant button feedback, skeleton screens, progress for anything long. Under 400ms feels like a conversation; over it feels like a queue.",
      "watchOut": "Spinners for everything. Show the result early, or a skeleton of it.",
      "definition": "Productivity soars when a computer and its users interact at a pace (<400ms) that ensures that neither has to wait on the other.",
      "credit": "Walter Doherty and Ahrvind Thadani, 1982",
      "demo": "doherty"
    },
    {
      "id": "postel",
      "name": "Postel's Law",
      "category": "behave",
      "plain": "Be strict in what you send out, and generous in what you accept from others.",
      "example": "Type john.smith@gmail.com or johnsmith@gmail.com and Gmail delivers both to the same inbox — it quietly ignores the dots instead of bouncing your mail as “address not found”. Google accepts the messy, human version of what you typed and sorts it out itself, rather than punishing you for a full stop. Be strict in what you send, generous in what you accept.",
      "live": [
        {
          "label": "Google support — “Dots don’t matter in Gmail addresses”",
          "url": "https://support.google.com/mail/answer/7436150"
        },
        {
          "label": "The Gmail dot trick, explained",
          "url": "https://tomba.io/blog/gmail-dot-trick-email-verification"
        }
      ],
      "designer": "Accept dates typed as 12/01/27, 12-01-2027 or \"12 Jan 2027\" — quietly fix them yourself. Rejecting a user for formatting is the product failing, not the user.",
      "watchOut": "Error messages for harmless differences, like a space in a card number.",
      "definition": "Be liberal in what you accept, and conservative in what you send.",
      "credit": "Jon Postel, 1980",
      "demo": "postel"
    },
    {
      "id": "tesler",
      "name": "Tesler's Law",
      "category": "behave",
      "plain": "Complexity cannot be destroyed — it can only be moved. Someone always has to carry it.",
      "example": "Tap the shutter on an iPhone and the phone does the focusing, the exposure, the HDR and the depth blur — a hundred decisions made for you in one tap. All that complexity still exists; it just lives inside the device now, not on your screen. The camera did not get simpler — the complexity moved from your hands to Apple’s engineers.",
      "live": [
        {
          "label": "iPhone — one tap, the phone handles the rest",
          "url": "https://www.apple.com/iphone/"
        },
        {
          "label": "Google search — one box; the complexity of ranking the web lives on Google’s side",
          "url": "https://www.google.com"
        }
      ],
      "designer": "Every simplification for the user is work moved onto your team and your system. That is the correct direction — just budget for it honestly.",
      "watchOut": "Hiding the complexity where the user cannot reach it — it has to live somewhere.",
      "definition": "Tesler’s Law, also known as The Law of Conservation of Complexity, states that for any system there is a certain amount of complexity which cannot be reduced.",
      "credit": "Larry Tesler",
      "demo": "visual",
      "visual": "tesler"
    },
    {
      "id": "occam",
      "name": "Occam's Razor",
      "category": "behave",
      "plain": "Between two explanations or solutions that work equally well, the simpler one is usually right.",
      "example": "Craigslist is a plain white page of blue text links, essentially unchanged since the 1990s — no photos, no shadows, no redesign — and it is still one of the most-used classifieds sites on the internet. It does one job, finding things near you, and it never added a feature that didn’t serve that job. The simplest thing that works is usually the right thing.",
      "live": [
        {
          "label": "Craigslist — the plain-HTML homepage, unchanged since 1995",
          "url": "https://designbycurio.com/learn/craigslist-plain-html-1995"
        },
        {
          "label": "Three decades, same design — and it still works",
          "url": "https://medium.com/@wincyrajan/welcome-to-the-wild-unchanged-world-of-craigslist-the-grandpa-of-the-internet-that-refuses-to-263b010171f1"
        }
      ],
      "designer": "Before adding a feature, a step or a setting, ask whether removing something solves the problem. The best interface decision is often a deletion.",
      "watchOut": "Simple for you, hard for them. Simplicity is judged by the person using it.",
      "definition": "Among competing hypotheses that predict equally well, the one with the fewest assumptions should be selected.",
      "credit": "William of Ockham, 14th century",
      "demo": "visual",
      "visual": "occam"
    },
    {
      "id": "aesthetic-usability",
      "name": "Aesthetic–Usability Effect",
      "category": "behave",
      "plain": "People believe beautiful products work better — and forgive their small faults.",
      "example": "People rate the iPhone as easier to use than plainer phones with the same features, and they forgive its quirks — a beautiful product gets its small faults forgiven, an ugly one gets blamed even when it works. That is why Apple polishes every pixel: the polish is not vanity, it buys patience. Beautiful does not just look better; it is perceived as working better.",
      "live": [
        {
          "label": "iPhone — Apple’s polished design",
          "url": "https://www.apple.com/iphone/"
        },
        {
          "label": "Behance — Unplugify redesign: friendly polish keeps people using a screen-time app",
          "url": "https://www.behance.net/gallery/257405735/Unplugify-Screen-Time-Mobile-App-UXUI-Redesign"
        }
      ],
      "designer": "Polish is not vanity — it buys patience. A beautiful product gets its errors forgiven; an ugly one gets blamed even when it works.",
      "watchOut": "Testers who love the look may not mention what confused them. Watch what they do, not just what they say.",
      "definition": "Users often perceive aesthetically pleasing design as design that’s more usable.",
      "credit": "Masaaki Kurosu and Kaori Kashimura, 1995",
      "demo": "visual",
      "visual": "aesthetic"
    }
  ],
  "lawCategories": [
    {
      "id": "all",
      "label": "All laws",
      "blurb": ""
    },
    {
      "id": "see",
      "label": "How we see",
      "blurb": "The eye groups, spots and simplifies before the brain even starts."
    },
    {
      "id": "decide",
      "label": "How we decide",
      "blurb": "Choices, effort and time — why people click, wait, rush or give up."
    },
    {
      "id": "remember",
      "label": "How we remember",
      "blurb": "Memory is small, leaky and biased toward beginnings, ends and unfinished things."
    },
    {
      "id": "behave",
      "label": "Design principles",
      "blurb": "Rules for the product itself: be fast, be forgiving, keep complexity on your side."
    }
  ],
  "versus": {
    "pragnanz": {
      "leftLabel": "Cluttered shape",
      "leftText": "Overlapping strokes, extra labels, and competing containers force the eye to decode parts individually.",
      "rightLabel": "Reduced form",
      "rightText": "Two interlocking geometric forms merge into one unmistakable symbol read in a single glance."
    },
    "jakob": {
      "leftLabel": "Reinvention tax",
      "leftText": "Hiding search bottom-left or moving cart controls forces returning visitors to re-learn basic navigation.",
      "rightLabel": "Familiar grammar",
      "rightText": "Logo top-left, search centered, primary utility top-right lets people act immediately."
    },
    "goalgradient": {
      "leftLabel": "0% start",
      "leftText": "Starting completely blank makes progress feel distant and increases early drop-off.",
      "rightLabel": "Head start",
      "rightText": "Showing Step 2 of 5 already complete pulls people toward the finish line faster."
    },
    "peakend": {
      "leftLabel": "Flat ending",
      "leftText": "Dropping users on a blank confirmation leaves a dull final impression despite smooth steps.",
      "rightLabel": "Clear celebratory finish",
      "rightText": "One memorable peak + confident completion receipt anchors positive recall."
    },
    "pareto": {
      "leftLabel": "Diluted polish",
      "leftText": "Spending equal engineering time on rarely opened preferences slows critical workflows.",
      "rightLabel": "Focused 20%",
      "rightText": "Polishing the core 20% of flows removes ~80% of daily friction for users."
    },
    "cognitiveload": {
      "leftLabel": "Dense overload",
      "leftText": "Five simultaneous popups, upsells, and walls of copy exhaust working memory.",
      "rightLabel": "Single clear task",
      "rightText": "One decision per screen with quiet hierarchy keeps user attention available."
    },
    "tesler": {
      "leftLabel": "Exposed wiring",
      "leftText": "Dumping manual settings onto end users passes system complexity onto their shoulders.",
      "rightLabel": "Absorbed by design",
      "rightText": "Sensible automation carries complexity on the engineering side so one tap works."
    },
    "occam": {
      "leftLabel": "Unnecessary chrome",
      "leftText": "Extra decorative cards and redundant controls obscure the primary path.",
      "rightLabel": "Essential only",
      "rightText": "Removing everything that does not serve the task reveals the cleanest solution."
    },
    "aesthetic": {
      "leftLabel": "Rough & hurried",
      "leftText": "Cramped margins and broken alignment make reliable code feel fragile and untrustworthy.",
      "rightLabel": "Crafted calm",
      "rightText": "Intentional typography and alignment earn patience and higher perceived usability."
    }
  },
  "stages": [
    {
      "id": "atoms",
      "index": "01",
      "name": "Atoms",
      "kicker": "The Primitives",
      "tagline": "Basic building blocks of matter that cannot be broken down further without losing their meaning.",
      "chemistryMetaphor": "In the physical world, atoms like Hydrogen and Carbon are the foundational elements of matter. In digital interfaces, atoms are HTML tags, color tokens, typography styles, and basic inputs.",
      "mohitPerspective": "Atoms in modern production are your Figma Design Tokens and React primitives. Do not design atoms in isolation thinking they represent a full feature; their job is to enforce brand consistency, accessibility (WCAG contrast), and tactile cohesion across every subsequent stage.",
      "keyTakeaway": "Atoms provide the global design vocabulary. If an atom changes (e.g. brand color or border radius), the whole system inherits the update seamlessly.",
      "tokensOrCode": {
        "language": "css",
        "code": ":root {\n  --accent: #b2ffe1;\n  --accent-fg: #212224;\n  --font-mono: \"SF Mono\", monospace;\n  --radius-btn: 6px; /* Geist button radius */\n}\n\n.btn-primitive {\n  display: inline-flex;\n  padding: 0.5rem 1rem;\n  background: var(--accent);\n  color: var(--accent-fg);\n  font-family: var(--font-mono);\n}",
        "caption": "CSS Tokens and primitive button atom"
      }
    },
    {
      "id": "molecules",
      "index": "02",
      "name": "Molecules",
      "kicker": "Functional Compounds",
      "tagline": "Simple groups of UI atoms bonded together to form a purposeful, single-responsibility component.",
      "chemistryMetaphor": "Combining two Hydrogen atoms with one Oxygen atom yields water (H₂O). In UI, combining a text input atom, a button atom, and a label atom yields a functional search form.",
      "mohitPerspective": "Molecules are the backbone of your UI library. Think of search bars, form field groups (label + helper text + input + validation error), author date-chips, or pagination selectors. They are tangible enough to be functional, yet abstract enough to fit anywhere.",
      "keyTakeaway": "Molecules foster reusability and encourage testing UI behavior (validation, keyboard events) in compact isolation.",
      "tokensOrCode": {
        "language": "tsx",
        "code": "// SearchForm Molecule composed of Label, Input, and Button Atoms\nexport function SearchFormMolecule({ onSearch }: { onSearch: (q: string) => void }) {\n  return (\n    <form className=\"flex items-center gap-2 border border-[var(--border-strong)] p-1\">\n      <SearchIcon className=\"h-4 w-4 text-[var(--ink-secondary)] ml-2\" />\n      <input type=\"text\" placeholder=\"Search systems...\" className=\"w-full bg-transparent px-2 py-1\" />\n      <button type=\"submit\" className=\"bg-[var(--accent)] text-[var(--accent-fg)] px-3 py-1 font-mono text-xs\">\n        Search\n      </button>\n    </form>\n  );\n}",
        "caption": "SearchForm component built from icon, input, and button atoms"
      }
    },
    {
      "id": "organisms",
      "index": "03",
      "name": "Organisms",
      "kicker": "Discrete UI Sections",
      "tagline": "Complex components composed of groups of molecules and/or atoms that form a standalone section of an interface.",
      "chemistryMetaphor": "Molecules combine to form complex organic structures like cells, tissue, and organs. In UI, a navigation bar, a product card grid, or an interactive dashboard header is an organism.",
      "mohitPerspective": "Organisms start feeling like actual product screens. This is where client stakeholders begin seeing the real interface come to life. In React, organisms are your feature components: <GlobalHeader />, <PricingTable />, <TestimonialsCarousel />, or <CaseStudyCard />.",
      "keyTakeaway": "Organisms demonstrate how discrete functional components join together into full UI patterns.",
      "tokensOrCode": {
        "language": "tsx",
        "code": "// GlobalHeader Organism composed of Brand Logo, Navigation Molecule, and Action Button\nexport function GlobalHeaderOrganism() {\n  return (\n    <header className=\"sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--glass-bg)] backdrop-blur\">\n      <div className=\"site-shell flex h-14 items-center justify-between\">\n        <BrandLogoAtom />\n        <NavLinksMolecule items={desktopNav} />\n        <div className=\"flex items-center gap-3\">\n          <ThemeToggleMolecule />\n          <ButtonAtom href=\"#contact\">Get In Touch</ButtonAtom>\n        </div>\n      </div>\n    </header>\n  );\n}",
        "caption": "GlobalHeader organism assembling multiple atoms and molecules"
      }
    },
    {
      "id": "templates",
      "index": "04",
      "name": "Templates",
      "kicker": "The Structural Skeletons",
      "tagline": "Page-level wireframes that arrange organisms, molecules, and atoms into layout architecture.",
      "chemistryMetaphor": "In biology, anatomy provides the skeleton and organ arrangement before individual variation occurs. In web design, templates define the layout grid, responsive breakpoints, and content slots.",
      "mohitPerspective": "Templates are where UX layout decisions and responsive design prove their strength. Instead of designing 50 separate Figma artboards for every single blog post or project, you design ONE resilient Template with slots for hero, metadata, story copy, and gallery.",
      "keyTakeaway": "Templates focus on content structure, layout hierarchy, and responsive fluid behavior rather than static content.",
      "tokensOrCode": {
        "language": "tsx",
        "code": "// CaseStudyTemplate: Layout structure with typed slots\nexport function CaseStudyTemplate({\n  headerSlot,\n  metadataSlot,\n  heroImageSlot,\n  storySlot,\n  outcomeSlot,\n}: CaseStudyTemplateProps) {\n  return (\n    <article className=\"py-12 site-shell\">\n      {headerSlot}\n      <div className=\"mt-8 border-y border-[var(--border-hairline)] py-6\">{metadataSlot}</div>\n      <div className=\"mt-10\">{heroImageSlot}</div>\n      <section className=\"mt-16\">{storySlot}</section>\n      <section className=\"mt-20\">{outcomeSlot}</section>\n    </article>\n  );\n}",
        "caption": "Template demonstrating layout architecture and slot composition"
      }
    },
    {
      "id": "pages",
      "index": "05",
      "name": "Pages",
      "kicker": "Living Real-World Instances",
      "tagline": "Specific instances of templates populated with real production content, live imagery, and real-world edge cases.",
      "chemistryMetaphor": "A generic human template becomes a specific living individual with unique features, voice, and traits. In digital design, a template becomes a live page with real data.",
      "mohitPerspective": "Pages are where your design system meets the harsh reality of real user data. Lorem Ipsum lies; real client headlines break layouts. Pages test whether your underlying atoms, molecules, organisms, and templates can withstand extreme real-world variations.",
      "keyTakeaway": "Pages test the resilience of the system against edge cases: character counts, internationalization, and missing assets.",
      "tokensOrCode": {
        "language": "tsx",
        "code": "// Live Page: Injects actual production data into the Template\nexport function PowerPackCaseStudyPage() {\n  const data = caseStudiesData['powerpack-elements'];\n  return (\n    <CaseStudyTemplate\n      headerSlot={<h1>{data.title}</h1>}\n      metadataSlot={<MetaList items={data.meta} />}\n      heroImageSlot={<ResponsiveImage src={data.heroImage.src} alt={data.heroImage.alt} />}\n      storySlot={<StorySteps steps={data.storySteps} />}\n      outcomeSlot={<OutcomeSummary heading={data.outcomeHeading} tags={data.outcomeTags} />}\n    />\n  );\n}",
        "caption": "Production page instantiating a template with live project content"
      }
    }
  ],
  "chapters": [
    {
      "number": 1,
      "slug": "designing-systems",
      "title": "Designing Systems",
      "summary": "Explores the fundamental shift from static, desktop-only canvas page mockups to responsive, component-driven design systems. Brad details why traditional web design workflows broke under modern multi-device realities.",
      "coreConcepts": [
        "The death of the static, pixel-perfect Photoshop/Figma page mockup.",
        "Embracing the fluid, multi-screen web as a continuum of responsive viewports.",
        "Design systems as a common shared language between design and engineering.",
        "Shifting the mindset from \"building pages\" to \"building modular systems\"."
      ],
      "mohitNotes": "When designing for enterprise SaaS products like WordPress plugins or cloud suites, designing \"screens\" leads to massive duplication and inconsistency. Building systems is the only way to deliver 10+ years of maintainable software craft."
    },
    {
      "number": 2,
      "slug": "atomic-design-methodology",
      "title": "Atomic Design Methodology",
      "summary": "Introduces the five distinct levels of atomic design: Atoms, Molecules, Organisms, Templates, and Pages. Explains how the hierarchy creates a mental model for constructing user interfaces deliberately.",
      "coreConcepts": [
        "The chemistry analogy: elements combining into molecules, cells, and organs.",
        "Moving fluidly between abstract primitives and concrete page deliverables.",
        "Simultaneous top-down and bottom-up design thinking.",
        "How the taxonomy provides clear terminology across design, dev, and product management."
      ],
      "mohitNotes": "Atomic Design is not a linear sequential process where you only design all atoms first. You prototype organisms and pages to discover what atoms are truly needed, then refactor them into clean, reusable primitives."
    },
    {
      "number": 3,
      "slug": "tools-of-the-trade",
      "title": "Tools of the Trade",
      "summary": "Covers how to create living pattern libraries, design system documentation tools (like Pattern Lab, Storybook, and Figma component libraries), and token pipelines.",
      "coreConcepts": [
        "Static style guides are dead on arrival; design systems must be living and versioned.",
        "Separation of structure, style, and content in component libraries.",
        "Using dynamic tokens (color, spacing, elevation) to drive multi-platform consistency.",
        "Making the pattern library the single source of truth for both designers and developers."
      ],
      "mohitNotes": "In my portfolio, the design tokens (--accent: #b2ffe1, --bg-canvas, typography scales) directly drive Tailwind, CSS variables, and the Owner CMS without manual synchronization."
    },
    {
      "number": 4,
      "slug": "the-atomic-workflow",
      "title": "The Atomic Workflow",
      "summary": "Rethinks the product delivery process. Instead of linear waterfall handoffs (wireframe → visual mock → frontend slice → backend code), atomic design demands continuous cross-disciplinary collaboration.",
      "coreConcepts": [
        "Killing the \"Big Reveal\" presentation where stakeholders see un-tested designs too late.",
        "Designing in parallel: designers and engineers collaborating in browser and Figma concurrently.",
        "Content-driven design: testing real copy early rather than relying on Lorem Ipsum.",
        "Fast feedback loops using component-level prototypes."
      ],
      "mohitNotes": "The best digital products are built by designers who understand front-end ergonomics and developers who care about visual typography. Atomic design creates the bridge between them."
    },
    {
      "number": 5,
      "slug": "maintaining-design-systems",
      "title": "Maintaining Design Systems",
      "summary": "Addresses governance, versioning, communication, and long-term evolutionary strategies for keeping design systems alive and adopted across organizations.",
      "coreConcepts": [
        "A design system is a living product serving other products, not a one-and-done project.",
        "Establishing clear contribution guidelines for new atoms and organisms.",
        "Semantic versioning and deprecation strategies for UI components.",
        "Measuring adoption and demonstrating tangible ROI across velocity and accessibility."
      ],
      "mohitNotes": "Design systems die from neglect or over-engineering. Keeping your taxonomy simple, maintaining audit logs (like my dashboard changelog), and automating tests preserves system health for years."
    }
  ],
  "principles": [
    {
      "index": "01",
      "title": "Do Not Fall into the \"Over-Atomization\" Trap",
      "body": "Not every <div> or text span needs to be an official design system atom. Create atoms only for truly reusable primitives (buttons, inputs, tokens, badges). Keep one-off micro-elements local to their organism."
    },
    {
      "index": "02",
      "title": "Design Bi-Directionally (Micro & Macro)",
      "body": "Great designers bounce between designing a single button atom and an entire template page. Zoom in to polish optical alignment and focus rings; zoom out to evaluate overall information density."
    },
    {
      "index": "03",
      "title": "Stress-Test with Worst-Case Data Early",
      "body": "Pages are your validation laboratory. Always populate your templates with 3-line German headlines, broken user avatars, 0-value states, and 9999+ notification badges before publishing components."
    },
    {
      "index": "04",
      "title": "Establish a Shared Token Pipeline",
      "body": "Align your Figma styles with your CSS custom properties and code constants. If a color is called \"--accent: #b2ffe1\", use the exact same name across design files, code repositories, and documentation."
    },
    {
      "index": "05",
      "title": "Prioritize Accessibility at the Atomic Level",
      "body": "Fixing accessibility at the Atom stage (keyboard focus outlines, semantic aria tags, 4.5:1 WCAG contrast) automatically cascades accessibility compliance to hundreds of downstream organisms and pages."
    }
  ],
  "book": {
    "originalUrl": "https://atomicdesign.bradfrost.com/",
    "authorUrl": "https://bradfrost.com/",
    "license": "Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)",
    "attributionNote": "All core methodology, chemical terminology, and structural principles originate from Brad Frost’s book \"Atomic Design\". This guide is an editorial study guide and interactive systems translation curated by me, Mohit Panchal, for product designers, front-end engineers, and design system practitioners.",
    "heroTagline": "Crafting modular, living design systems from the atomic level up — not as isolated canvas pages, but as hierarchical user interface ecosystems."
  }
};
