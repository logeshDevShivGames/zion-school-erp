export default function Checkbox({ id, name, checked, onChange, label, className = "", ...props }) {
  return (
    <div className="flex items-center space-x-2">
      <input
        id={id}
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className={`h-4 w-4 text-primary border-gray-300 rounded ${className}`}
        {...props}
      />
      {label && (
        <label htmlFor={id} className="text-sm text-gray-700">
          {label}
        </label>
      )}
    </div>
  );
}
