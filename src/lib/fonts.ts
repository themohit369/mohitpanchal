const ALL = [300, 400, 450, 500, 600, 700], FROM_400 = [400, 450, 500, 600, 700], FIXED = [300, 400, 500, 600, 700];

/** Fonts the dashboard offers, with the weights each one really has. Their files are in /public/fonts, declared in src/styles/fonts.css. */
export const TEXT_FONTS: Record<string, number[]> = {
  "Inter Tight": ALL, Inter: ALL, Geist: ALL, Manrope: ALL, "DM Sans": ALL, "Instrument Sans": FROM_400, "Hanken Grotesk": ALL, "Schibsted Grotesk": FROM_400, "Space Grotesk": ALL,
  "Bricolage Grotesque": ALL, Sora: ALL, Archivo: ALL, Syne: FROM_400, Fraunces: ALL, Newsreader: ALL, "Playfair Display": FROM_400, "EB Garamond": FROM_400, "Instrument Serif": [400],
};
export const MONO_FONTS: Record<string, number[]> = { "Geist Mono": FIXED, "JetBrains Mono": FIXED, "IBM Plex Mono": FIXED, "DM Mono": [300, 400, 500], "Space Mono": [400, 700], "Fira Code": FIXED };
