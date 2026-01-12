export default function SelectInput({
  id,
  name,
  value,
  onChange,
  options = [],
  className = "",
  ...props
}) {
  return (
    <div className="relative w-full">
      {/* The select input */}
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className={`
         w-full px-3 py-2 bg-white  border-1 border-gray-200  rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-800 ${className}
        `}
        {...props}>
        {options.map((option) =>
          typeof option === "object" ? (
            <option
              key={option.value}
              value={option.value}
              disabled={option?.disabled}>
              {option.label}
            </option>
          ) : (
            <option key={option} value={option}>
              {option}
            </option>
          )
        )}
      </select>

      {/* The dropdown icon */}
      {/* <img
        src="/icons/icon.png"
        alt="Dropdown Icon"
        className="pointer-events-none w-2 absolute right-3 top-1/2 transform -translate-y-1/2
                   filter dark:invert"
      /> */}
    </div>
  );
}
