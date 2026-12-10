import { Link } from 'react-router-dom';
import { useSeoHead } from '../hooks/usePortfolioState';

// Privacy Policy — what this website actually does with visitor data.
// Written plainly and honestly for this site: it is hosted on Vercel,
// uses Google Analytics and Google Fonts, and keeps a small content cache
// in the browser. There are no accounts, no forms and no newsletter.
// Layout follows the website's own page layout (same as Laws of UX):
// top meta row, big display heading, then each section in the site's
// two-column grid — number + title on the left, body text on the right.
// Structure follows the reference privacy policy
// (pascalstrasche.com/privacy-policy), adapted to these real services.
const SECTIONS: { num: string; title: string; body: React.ReactNode }[] = [
  {
    num: '01',
    title: 'In short',
    body: (
      <p>
        This website has no accounts, no forms and no newsletter. It uses Google Analytics to
        see how the site is used, it is hosted on Vercel, and its fonts come from Google. A
        small content cache is kept in your browser so updated content shows instantly. Nothing
        else is collected about you here.
      </p>
    ),
  },
  {
    num: '02',
    title: 'Hosting and server logs',
    body: (
      <>
        <p>
          The website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA,
          and delivered through its network. When you open a page, Vercel processes the data your
          browser sends with every request:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>IP address</li>
          <li>Date and time of the request</li>
          <li>The page or file requested</li>
          <li>The page you came from (referrer)</li>
          <li>Browser and operating system</li>
        </ul>
        <p className="mt-3">
          This data is needed to deliver the page and to keep it secure. I keep no log files of
          my own. Vercel stores request data only for a short time, as described in its{' '}
          <a
            href="https://vercel.com/legal/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            privacy policy
          </a>
          .
        </p>
      </>
    ),
  },
  {
    num: '03',
    title: 'Analytics',
    body: (
      <>
        <p>
          This website uses Google Analytics 4 (Google LLC) to understand how it is used — which
          pages are visited, for how long, and from which kind of device and browser. Google
          Analytics sets cookies in your browser and may collect your IP address, which Google
          may process in the United States. The data is used only in aggregate, to improve the
          site; it is not sold and not used to identify you.
        </p>
        <p className="mt-3">
          You can opt out by installing the{' '}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            Google Analytics opt-out add-on
          </a>{' '}
          or by blocking third-party cookies in your browser settings. See also Google&apos;s{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            privacy policy
          </a>
          .
        </p>
      </>
    ),
  },
  {
    num: '04',
    title: 'Fonts',
    body: (
      <p>
        The fonts on this site are loaded from Google Fonts. When a page loads, your browser
        requests the font files from Google&apos;s servers, which see your IP address and
        browser details. No other data is sent with that request.
      </p>
    ),
  },
  {
    num: '05',
    title: 'Controller',
    body: (
      <>
        <p>Mohit Panchal, Kota, Rajasthan, India · 324009</p>
        <p className="mt-1">
          E-mail:{' '}
          <a href="mailto:mohitp846@gmail.com" className="editorial-link">
            mohitp846@gmail.com
          </a>
        </p>
      </>
    ),
  },
  {
    num: '06',
    title: 'Contact by e-mail',
    body: (
      <p>
        If you write to me, I process your e-mail address and the content of your message to
        answer you. I delete the correspondence once the matter is settled, unless the law
        requires me to keep it longer.
      </p>
    ),
  },
  {
    num: '07',
    title: 'Links to other websites',
    body: (
      <p>
        Links to LinkedIn, Dribbble, Behance, Instagram, GitHub and client websites are plain
        links. Data reaches those services only when you click a link, and from there their own
        privacy policies apply.
      </p>
    ),
  },
  {
    num: '08',
    title: 'What runs in your browser',
    body: (
      <p>
        The local time, the copy button for the e-mail address and the animations run entirely in
        your browser. The site also keeps a small copy of its own content in your browser&apos;s
        local storage, so updated content shows instantly on your next visit instead of the
        older version. You can clear it at any time in your browser settings — the site will
        simply load its content fresh. Nothing is sent back from your device.
      </p>
    ),
  },
  {
    num: '09',
    title: 'Your rights',
    body: (
      <p>
        You can ask me at any time for access to, correction of, or deletion of any personal
        data I hold about you. An e-mail to the address above is enough.
      </p>
    ),
  },
];

export function PrivacyPolicyPage() {
  useSeoHead({
    title: 'Privacy Policy — Mohit Panchal',
    description:
      'Privacy policy for mohitpanchal.vercel.app — hosting, analytics, fonts, and your rights.',
    path: '/privacy-policy',
  });

  return (
    <main className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/ Legal</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            Last updated: 10 December 2026
          </span>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]">
              Privacy Policy
            </h1>
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
              What this website does with your data, in plain words.
            </p>
          </div>
        </div>

        <div className="mt-12">
          {SECTIONS.map((s) => (
            <section
              key={s.num}
              className="site-grid gap-y-3 border-t border-[var(--border-hairline)] py-8"
            >
              <div className="col-span-4 sm:col-span-8 lg:col-span-4">
                <h2 className="font-display text-xl font-medium text-[var(--ink-primary)]">
                  <span className="mono-label mr-3 text-[var(--ink-tertiary)]">{s.num}</span>
                  {s.title}
                </h2>
              </div>
              <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
                <div className="max-w-[68ch] text-[15.5px] leading-[1.7] text-[var(--ink-secondary)]">
                  {s.body}
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 border-t border-[var(--border-hairline)] pt-6">
          <Link to="/" className="editorial-link text-[15px]">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
