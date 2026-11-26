import { statusClass } from './ui-classes';

export function Loader({ label }: { label: string }) {
  return (
    <div className={statusClass} role="status">
      <span
        aria-hidden="true"
        className="size-7 rounded-full border-2 border-store-line border-t-store-accent motion-safe:animate-spin"
      />
      <span>{label}</span>
    </div>
  );
}
