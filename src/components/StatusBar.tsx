import { Activity } from "lucide-react";

type StatusBarProps = {
  status: string;
};

export function StatusBar({ status }: StatusBarProps) {
  return (
    <footer className="status-bar">
      <Activity size={15} aria-hidden="true" />
      <span>{status}</span>
    </footer>
  );
}
