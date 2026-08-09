import { useCallback } from "react";
import { sanitizeMoneyInput } from "../lib/money";

interface MoneyInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function MoneyInput({
  value,
  onChange,
  placeholder = "0.00",
  disabled = false,
}: MoneyInputProps) {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleaned = sanitizeMoneyInput(e.target.value);
      onChange(cleaned);
    },
    [onChange]
  );

  return (
    <div className="money-input">
      <span className="dollar-sign" aria-hidden="true">
        $
      </span>
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Amount in dollars"
        autoComplete="off"
      />
    </div>
  );
}
