/** Visible marker for a policy value that hasn't been confirmed. */
export function Tbc({ value, suffix = "" }: { value: string | number | null | undefined; suffix?: string }) {
  if (value !== null && value !== undefined && value !== "") return <>{value}{suffix}</>;
  return <mark className="rounded-[2px] bg-warning/15 px-1 font-mono text-[0.85em] text-warning">[to be confirmed]</mark>;
}
