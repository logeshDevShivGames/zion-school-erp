import { useState } from "react";

export default function FileInput({ id, name, onChange,value, accept = "*", multiple = false, className = "", ...props }) {
  const [fileName, setFileName] = useState("");

  const handleChange = (e) => {
    const files = Array.from(e.target.files);
    const names = files.map((f) => f.name).join(", ");
    setFileName(names);
    onChange(e);
  };

  return (
    <div>
      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className={`block w-full text-sm text-gray-900 file:mr-4 file:py-2 file:px-4
                   file:rounded-md file:border-0 file:text-sm file:font-semibold
                   file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100
                   cursor-pointer ${className}`}
        {...props}
      />
      {fileName && (
        <p className="mt-1 text-sm text-gray-600 truncate">{fileName}</p>
      )}
    </div>
  );
}
