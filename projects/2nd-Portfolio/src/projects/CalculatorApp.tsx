/*
  What this file does:
  Your CALCULATOR, rebuilt as a React + TypeScript component.
  It keeps the logic and the look of your first version:
    - the calculation is a text, for example "12 + 3". Buttons 0-9, ".", + - * /, "=" and "Clear" change it.
    - the calculation is saved in localStorage, so it is still there next time.
    - look: black background, round gray number buttons, round orange operator buttons.
  What is different: "=" does NOT use eval() any more. It uses the safe parser in lib/mathParser.ts
  (the reason is explained at the top of that file).
  Extra: you can also type on the keyboard: 0-9 . + - * / and "=" , and C or Delete to clear.

  Tailwind classes used here:
    size-[60px] rounded-full = a round button 60px wide and tall
    text-[26px]              = text size 26px (the number in [] is the exact value)
    bg-[#333]                = the gray of your old CSS; bg-[#fea00a] = the orange
    grid grid-cols-4 gap-x-1.5 gap-y-4 = a grid with 4 columns and a little space between the buttons
    break-all                = a very long calculation breaks into the next line
*/

import { useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { evaluateExpression } from "../lib/mathParser";
import { safeGetItem, safeSetItem } from "../lib/safeStorage";

// The name of the box in localStorage. We use our own name so it never clashes with other sites on the same address.
const STORAGE_KEY = "rdm-calculator";

// Stop the text from growing forever.
const MAX_LENGTH = 40;

// One button of the calculator.
interface CalcKey {
  label: string; // what is written on the button
  insert: string; // what is added to the calculation (empty for "=")
  speak: string; // what a screen reader says
  style: "gray" | "orange";
}

// The rows are the same as in your first calculator. Operators add spaces around them, like before.
const KEYS: CalcKey[] = [
  { label: "1", insert: "1", speak: "1", style: "gray" },
  { label: "2", insert: "2", speak: "2", style: "gray" },
  { label: "3", insert: "3", speak: "3", style: "gray" },
  { label: "+", insert: " + ", speak: "plus", style: "orange" },
  { label: "4", insert: "4", speak: "4", style: "gray" },
  { label: "5", insert: "5", speak: "5", style: "gray" },
  { label: "6", insert: "6", speak: "6", style: "gray" },
  { label: "-", insert: " - ", speak: "minus", style: "orange" },
  { label: "7", insert: "7", speak: "7", style: "gray" },
  { label: "8", insert: "8", speak: "8", style: "gray" },
  { label: "9", insert: "9", speak: "9", style: "gray" },
  { label: "*", insert: " * ", speak: "times", style: "orange" },
  { label: "0", insert: "0", speak: "0", style: "gray" },
  { label: ".", insert: ".", speak: "decimal point", style: "gray" },
  { label: "=", insert: "", speak: "equals", style: "gray" },
  { label: "/", insert: " / ", speak: "divided by", style: "orange" },
];

const KEY_CLASS = {
  gray: "bg-[#333] text-white",
  orange: "bg-[#fea00a] text-white",
};

// A saved text comes from localStorage, so we check it: only digits, dots, spaces and + - * /.
function readSavedCalculation(): string {
  const saved = safeGetItem(STORAGE_KEY);
  if (saved === null || saved.length > MAX_LENGTH) return "";
  return /^[0-9 .+\-*/]*$/.test(saved) ? saved : "";
}

export default function CalculatorApp() {
  // useState gives the component a memory. "calculation" is the text on the screen.
  const [calculation, setCalculation] = useState<string>(readSavedCalculation);

  // A short message when the calculation cannot be done (for example dividing by zero).
  const [message, setMessage] = useState("");

  // Change the calculation, save it, and clear the old message.
  const update = (next: string) => {
    setCalculation(next);
    safeSetItem(STORAGE_KEY, next);
    setMessage("");
  };

  const append = (value: string) => {
    if (calculation.length + value.length > MAX_LENGTH) return;
    update(calculation + value);
  };

  // The "=" button. If the calculation is wrong we only show a message and keep the text, like before.
  const equals = () => {
    const result = evaluateExpression(calculation);
    if (result.ok) {
      update(String(result.value));
    } else {
      setMessage(result.error);
    }
  };

  const clear = () => update("");

  // Keyboard typing. The event comes from a button inside the calculator and "bubbles up" to this handler.
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key;
    if (/^[0-9.]$/.test(key)) {
      append(key);
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      event.preventDefault(); // "/" would open the browser's quick find in some browsers
      append(` ${key} `);
    } else if (key === "=") {
      event.preventDefault();
      equals();
    } else if (key === "Delete" || key === "c" || key === "C") {
      clear();
    }
  };

  return (
    <div
      role="group"
      aria-label="Calculator"
      onKeyDown={handleKeyDown}
      className="bg-black p-6 text-white"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* <output> is the HTML tag for the result of a calculation. aria-live reads changes aloud. */}
      <output aria-live="polite" className="mt-2 mb-1 block min-h-[1.3em] text-[45px] leading-tight break-all">
        {calculation === "" ? "\u00A0" : calculation}
      </output>

      {message !== "" && (
        <p role="alert" className="text-sm text-[#fea00a]">
          {message}
        </p>
      )}

      <div className="mt-4 grid w-fit grid-cols-4 gap-x-1.5 gap-y-4">
        {KEYS.map((key) => (
          <button
            key={key.label}
            type="button"
            aria-label={key.speak}
            onClick={key.label === "=" ? equals : () => append(key.insert)}
            className={`size-[60px] cursor-pointer rounded-full text-[26px] transition-transform active:scale-95 ${KEY_CLASS[key.style]}`}
          >
            {key.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={clear}
        className="mt-4 size-[60px] cursor-pointer rounded-full bg-[#333] text-[17px] text-white transition-transform active:scale-95"
      >
        Clear
      </button>
    </div>
  );
}
