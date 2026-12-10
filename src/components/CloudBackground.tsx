import { useCmsContent } from '../hooks/useCmsContent';

/**
 * CloudBackground — TypeSafe-style soft cloudy wash + grain.
 *
 * Pure CSS/SVG, no image file: layered radial gradients (the three colours
 * come from the dashboard via --cloud-c1/2/3) blurred into cloud blobs,
 * with an feTurbulence grain overlay. Shown ONLY in the hero (fades out
 * toward the bottom) and the footer (fades out toward the top) — never in
 * the middle sections. Static, no animation.
 */
export default function CloudBackground({ variant }: { variant: 'hero' | 'footer' }) {
  const { appearance } = useCmsContent();
  const cb = appearance.cloudBackground;
  if (!cb) return null;
  // Gradient and grain are independent: turning the gradient off never
  // kills the grain — the grainy texture always stays (unless grain itself
  // is switched off in the dashboard).
  const showWash = cb.enabled === true;
  const showGrain = cb.grain === true;
  if (!showWash && !showGrain) return null;

  // Full-bleed on purpose: any hard inset (px offsets) draws a visible
  // rectangular edge and the wash stops feeling like clouds. The mask in
  // index.css feathers ALL four sides, so it melts into the page.
  // Hero extends 80px above the section (header height) so the colour sits
  // behind the header, strongest at the very top — like Pascal's site.
  const box: React.CSSProperties =
    variant === 'hero'
      ? { top: -80, left: 0, right: 0, bottom: 0 }
      : { top: 0, left: 0, right: 0, bottom: 0 };

  // Footer mirrors the hero vertically: the footer mask is opaque at the
  // BOTTOM (fading upward), so the blobs must sit at the bottom too —
  // hero blobs live at the top, where the footer mask is transparent, which
  // is why the footer wash looked so faint. Footer is also a touch stronger
  // (1.35x the dashboard opacity) so the colours read clearly.
  const wash: React.CSSProperties =
    variant === 'hero'
      ? {
          backgroundImage: [
            // Pascal-style pastel aurora: mint strongest top-right, pale sky blue
            // across the top-centre, fainter lavender along the left and centre.
            // Colour lives at the top and dissolves well before the section ends.
            'radial-gradient(ellipse 56% 50% at 84% 0%, var(--cloud-c1), transparent 70%)',
            'radial-gradient(ellipse 64% 46% at 50% 4%, var(--cloud-c3), transparent 72%)',
            'radial-gradient(ellipse 44% 40% at 12% 22%, var(--cloud-c2), transparent 70%)',
            'radial-gradient(ellipse 40% 36% at 54% 38%, var(--cloud-c2), transparent 72%)',
            'radial-gradient(ellipse 36% 32% at 30% 8%, var(--cloud-c3), transparent 72%)',
          ].join(', '),
          filter: 'blur(64px)',
          transform: 'scale(1.15)',
          opacity: 'var(--cloud-opacity, 0.5)',
        }
      : {
          backgroundImage: [
            // Same aurora, mirrored to the bottom: mint strongest bottom-right,
            // sky blue across the bottom-centre, lavender along the left/centre.
            'radial-gradient(ellipse 56% 50% at 84% 100%, var(--cloud-c1), transparent 70%)',
            'radial-gradient(ellipse 64% 46% at 50% 96%, var(--cloud-c3), transparent 72%)',
            'radial-gradient(ellipse 44% 40% at 12% 78%, var(--cloud-c2), transparent 70%)',
            'radial-gradient(ellipse 40% 36% at 54% 62%, var(--cloud-c2), transparent 72%)',
            'radial-gradient(ellipse 36% 32% at 30% 92%, var(--cloud-c3), transparent 72%)',
          ].join(', '),
          filter: 'blur(64px)',
          transform: 'scale(1.15)',
          opacity: 'calc(var(--cloud-opacity, 0.5) * 1.35)',
        };

  return (
    <div
      aria-hidden="true"
      style={box}
      className={`pointer-events-none absolute overflow-hidden ${variant === 'hero' ? 'cloud-bg-hero' : 'cloud-bg-footer'}`}
    >
      {showWash && <div className="absolute inset-0" style={wash} />}
      {showGrain && <div className="cloud-bg-grain absolute inset-0" />}
    </div>
  );
}
