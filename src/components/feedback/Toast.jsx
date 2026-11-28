import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function Toast({
  message,
  type = "success",
  onClose,
}) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, 3500);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const success = type === "success";
  const Icon = success ? CheckCircle2 : AlertCircle;

  return (
    <div
      role="status"
      className={[
        "cr-toast fixed bottom-5 left-4 right-4 z-[120] flex items-start gap-3 sm:left-auto sm:right-5 sm:max-w-sm",
        "rounded-[14px] border bg-surface p-4 shadow-[var(--shadow-pop)]",
        success ? "border-green-200" : "border-red-200",
      ].join(" ")}
    >
      <Icon
        size={20}
        aria-hidden="true"
        className={success ? "mt-0.5 shrink-0 text-green-600" : "mt-0.5 shrink-0 text-red-600"}
      />

      <p className="min-w-0 flex-1 text-sm leading-6 text-ink [overflow-wrap:anywhere]">{message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="-my-2.5 -mr-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-[10px] text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-700"
      >
        <X size={17} />
      </button>
    </div>
  );
}