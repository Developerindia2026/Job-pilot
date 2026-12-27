import { useRef } from "react";

interface OtpInputProps {
  value: string[];
  onChange: (newValue: string[]) => void;
  hasError?: boolean;
}

export default function OtpInput({
  value,
  onChange,
  hasError = false,
}: OtpInputProps) {
  const length = value.length;

  // Stores references to the boxes so the cursor can move automatically.
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focuses the OTP box at the given position.
  function focusBox(index: number) {
    inputRefs.current[index]?.focus();
  }

  // Keeps only one digit in the current box, then moves to the next box.
  function handleChange(index: number, typedValue: string) {
    const digits = typedValue.replace(/\D/g, "");
    const digit = digits.slice(-1);
    const updatedOtp = [...value];

    updatedOtp[index] = digit;
    onChange(updatedOtp);

    if (digit && index < length - 1) focusBox(index + 1);
  }

  // Backspace on an empty box moves the cursor to the previous conbox.
  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      focusBox(index - 1);
    }
  }

  // Fills the boxes when the user pastes a complete OTP.
  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);

    const updatedOtp = Array(length).fill("");
    pastedDigits.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    onChange(updatedOtp);
    focusBox(Math.min(pastedDigits.length, length - 1));
  }

  return (
    <div
      className="grid gap-2 sm:gap-3"
      style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
    >
      {value.map((digit, index) => {
        let borderClass = "border-white/10";
        if (digit) borderClass = "pop border-violet-500/60";
        if (hasError) borderClass = "border-red-500/70";

        return (
          <input
            key={index}
            ref={(element) => {
              inputRefs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={digit}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            autoFocus={index === 0}
            aria-label={`Digit ${index + 1} of ${length}`}
            className={`aspect-square w-full min-w-0 rounded-lg border bg-white/[0.04] text-center text-lg font-semibold outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 sm:text-xl ${borderClass}`}
          />
        );
      })}
    </div>
  );
}
