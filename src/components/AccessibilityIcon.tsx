/**
 * Universal Accessibility Symbol (UN / ISO standard human figure inside a circle)
 * Crisp 24x24 vector icon with balanced stroke weight.
 */
export function AccessibilityIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.75" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="7.1" r="1.35" fill="currentColor" />
      <path
        d="M7.4 10.25H16.6M12 10.25V13.85M12 13.85L9.65 17.6M12 13.85L14.35 17.6"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
