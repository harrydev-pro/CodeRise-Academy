import { AlertCircle } from "lucide-react";

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[10px] border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
    >
      <AlertCircle size={19} className="mt-0.5 shrink-0" aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <p className="[overflow-wrap:anywhere]">{message}</p>
        {onRetry && (
          <button type="button" className="mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-2" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
