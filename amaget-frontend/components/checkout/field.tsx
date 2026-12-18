import { IoChevronDown } from "react-icons/io5";

export const inputClass =
  "w-full rounded-xl border border-foreground/15 bg-secondary px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/35 outline-none transition-colors focus:border-primary";
export const inputErrorClass = "!border-red-500/60 focus:!border-red-500";

export function Field({
  label,
  span = "",
  htmlFor, // accepted for API compatibility; the wrapping <label> already links input and text
  error,
  required,
  children,
}: {
  label: string;
  span?: string;
  htmlFor?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={span}>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-foreground/60">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
        {children}
      </label>
      {error && (
        <p
          id={htmlFor ? `${htmlFor}-error` : undefined}
          role="alert"
          className="mt-1 text-xs text-red-500"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${className} cursor-pointer appearance-none pr-10`}
      >
        {children}
      </select>
      <IoChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/45" />
    </div>
  );
}
