import { StreamStatus } from "../lib/types";

type StreamStatusBadgeProps = {
  status: StreamStatus;
};

const statusStyles: Record<
  StreamStatus,
  { container: string; dot: string; label: string }
> = {
  connecting: {
    container: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
    label: "Connecting…",
  },
  open: {
    container: "bg-green-100 text-green-800",
    dot: "bg-green-500",
    label: "Connected",
  },
  error: {
    container: "bg-rose-100 text-rose-700",
    dot: "bg-rose-500",
    label: "Disconnected – retrying",
  },
};

export function StreamStatusBadge({ status }: StreamStatusBadgeProps) {
  const styles = statusStyles[status];

  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${styles.container}`}
    >
      <span className={`flex h-2 w-2 rounded-full ${styles.dot}`} />
      Live updates&nbsp;
      {styles.label}
    </span>
  );
}

export default StreamStatusBadge;
