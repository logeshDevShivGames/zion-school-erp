export default function RadioGroup({ name, value, onChange, options = [], className = "", ...props }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {options.map((option, index) => {
        const optionId = `${name}-${option.value ?? index}`;
        return (
          <div key={optionId} className="flex items-center space-x-2">
            <input
              type="radio"
              id={optionId}
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="h-4 w-4 text-primary border-gray-300"
              {...props}
            />
            <label htmlFor={optionId} className="text-sm text-gray-700">
              {option.label}
            </label>
          </div>
        );
      })}
    </div>
  );
}
