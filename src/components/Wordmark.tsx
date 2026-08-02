interface WordmarkProps {
  className?: string;
  compact?: boolean;
}

// The droplet from the app icon, drawn inline so it scales with the type and
// picks up the current colour rather than shipping another asset.
const Wordmark = ({ className = '', compact = false }: WordmarkProps) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <svg
      viewBox="0 0 24 24"
      className={compact ? 'w-5 h-5' : 'w-7 h-7'}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2.5c4.2 5.5 6.6 9.3 6.6 12A6.6 6.6 0 0 1 5.4 14.5c0-2.7 2.4-6.5 6.6-12z"
        fill="hsl(var(--primary))"
      />
      <circle cx="9.6" cy="15.2" r="1.9" fill="hsl(var(--card))" />
    </svg>

    <div className="leading-none">
      <span
        className={`block font-semibold tracking-tight text-foreground ${
          compact ? 'text-sm' : 'text-lg'
        }`}
      >
        SmartBrix
      </span>
      {!compact && (
        <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground mt-1">
          Orchard Control
        </span>
      )}
    </div>
  </div>
);

export default Wordmark;
