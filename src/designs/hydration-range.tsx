/** An invisible range input over a hydration control, for the keyboard and screen readers. */
const HydrationRange = ({
  label,
  hydration,
  min,
  max,
  onChange,
}: {
  label: string;
  hydration: number;
  min: number;
  max: number;
  onChange: (hydration: number) => void;
}) => (
  <input
    type="range"
    aria-label={label}
    aria-valuetext={`${hydration}%`}
    min={min}
    max={max}
    value={hydration}
    onChange={(event) => onChange(Number(event.target.value))}
    className="pointer-events-none absolute inset-0 size-full opacity-0"
  />
);

export default HydrationRange;
