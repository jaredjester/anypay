import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon = "📭",
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div style={{ fontSize: "2.5rem", marginBottom: "var(--space-md)" }} aria-hidden="true">
        {icon}
      </div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && <div style={{ marginTop: "var(--space-lg)" }}>{action}</div>}
    </div>
  );
}
