/** Files added in the dashboard, or a full link. Anything else is a file in /public/img. */
const STORED = /^(https:\/\/|\/_blob\/|\/media\/|data:(image|font)\/)/;

/** Turns a stored picture or font value into a URL. */
export const picture = (value: string) => (STORED.test(value) ? value : `/img/${value}`);

/** A PDF in /public. */
const OWN_PDF = /^\/[\w-]+\.pdf$/i;

/** An uploaded document such as the resume: opens as a file, not as a page of the site. */
export const isFile = (value: string) => /^\/(_blob|media)\//.test(value) || OWN_PDF.test(value);

/** Only lets through link types that are safe to put in an href. */
export function safeUrl(value: string): string {
  const v = value.trim();
  if (/^(https?:|mailto:|tel:|#|\/)/i.test(v)) return v;
  return /^[\w-]+(\.[\w-]+)+/.test(v) ? `https://${v}` : "#";
}
