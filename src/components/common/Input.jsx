import { forwardRef } from "react";

const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    id,
    type = "text",
    className = "",
    ...props
  },
  ref
) {
  const inputId =
    id ?? props.name ?? `input-${label?.replace(/\s+/g, "-")}`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}

      <input
        ref={ref}
        id={inputId}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${inputId}-error`
            : hint
              ? `${inputId}-hint`
              : undefined
        }
        className={[
          "min-h-11 w-full rounded-[10px] border bg-surface px-3.5 py-2.5",
          "text-sm text-ink outline-none transition-[border-color,box-shadow] duration-150",
          "placeholder:text-gray-500",
          "focus:border-brand-600 focus:ring-3 focus:ring-brand-600/20",
          error ? "border-red-400" : "border-[var(--border-strong)]",
          className,
        ].join(" ")}
        {...props}
      />

      {hint && !error && (
        <p id={`${inputId}-hint`} className="text-xs text-gray-500">
          {hint}
        </p>
      )}

      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;