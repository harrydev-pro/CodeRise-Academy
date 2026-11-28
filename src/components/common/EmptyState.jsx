import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";

export default function EmptyState({
  title = "Nothing here yet",
  description = "There is no information to display.",
  action,
  actionLabel,
  actionHref,
  icon: Icon = Inbox,
}) {
  const resolvedAction = action ?? (actionLabel && actionHref
    ? <Link to={actionHref} className="btn btn-primary">{actionLabel}</Link>
    : null);

  return (
    <div className="cr-fade-in flex flex-col items-center justify-center rounded-[14px] border border-dashed border-gray-200 bg-surface px-6 py-12 text-center">
      <div className="mb-4 rounded-[10px] border border-brand-100 bg-brand-50 p-3">
        <Icon size={24} className="text-brand-600" aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold text-ink">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
        {description}
      </p>

      {resolvedAction && <div className="mt-5">{resolvedAction}</div>}
    </div>
  );
}