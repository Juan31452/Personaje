import type { ChangeEvent } from "react";

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  disabled?: boolean;
  onChange: (value: T) => void;
}

/** Selector con etiqueta. Ignora valores que no estén en la lista de opciones. */
function SelectField<T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: SelectFieldProps<T>) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const selected = options.find(
      (option) => option.value === event.currentTarget.value,
    );
    if (selected) onChange(selected.value);
  };

  return (
    <label className="editor-field">
      <span>{label}</span>
      <select value={value} onChange={handleChange} disabled={disabled}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default SelectField;
