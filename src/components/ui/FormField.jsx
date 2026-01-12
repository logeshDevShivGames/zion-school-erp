export default function FormField({
  id,
  label,
  error,
  helperText,
  children,
  className,
}) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className={`block text-sm font-medium text-gray-700 text-left mb-1  `}>
          {label}
        </label>
      )}
      {children}
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-gray-300 mt-1">
          {helperText}
        </p>
      )}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
