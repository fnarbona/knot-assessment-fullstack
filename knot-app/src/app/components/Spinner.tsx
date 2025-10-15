type SpinnerProps = {
  tone?: "light" | "dark";
};

export function Spinner({ tone = "light" }: SpinnerProps) {
  const borderClass =
    tone === "light" ? "border-white/80" : "border-slate-400";

  return (
    <span
      aria-hidden="true"
      className={`h-4 w-4 animate-spin rounded-full border-2 border-t-transparent ${borderClass}`}
    />
  );
}

export default Spinner;
