export function GridGuidesOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[45]"
    >
      <div className="site-shell h-full">
        <div className="site-grid h-full">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className={`h-full border-x border-[var(--guide-line)] ${
                index >= 8 ? 'hidden lg:block' : index >= 4 ? 'hidden sm:block' : 'block'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
