import { useState } from "react";
import { calculate } from "../utils/calculator.js";

const buttons = [
  ["7", "8", "9", "/"],
  ["4", "5", "6", "x"],
  ["1", "2", "3", "-"],
  ["0", ".", "=", "+"],
];

const spokenNames = { "/": "divide", x: "multiply", "-": "subtract", "+": "add", "=": "equals", ".": "decimal point" };

export default function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState(null);
  const [pendingSign, setPendingSign] = useState(null);
  const [startFresh, setStartFresh] = useState(true);

  const hasError = display === "Error";

  const pressNumber = (digit) => {
    if (startFresh || hasError) {
      setDisplay(digit);
      setStartFresh(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const pressDot = () => {
    if (startFresh || hasError) {
      setDisplay("0.");
      setStartFresh(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const pressSign = (sign) => {
    if (hasError) return;
    const current = parseFloat(display);

    if (startFresh && pendingSign) {
      setPendingSign(sign);
      return;
    }

    if (storedValue !== null && pendingSign) {
      const result = calculate(storedValue, current, pendingSign);
      setStoredValue(result === "Error" ? null : result);
      setDisplay(String(result));
      setPendingSign(result === "Error" ? null : sign);
    } else {
      setStoredValue(current);
      setPendingSign(sign);
    }

    setStartFresh(true);
  };

  const pressEquals = () => {
    if (pendingSign === null || storedValue === null) return;

    const result = calculate(storedValue, parseFloat(display), pendingSign);

    setDisplay(String(result));
    setStoredValue(null);
    setPendingSign(null);
    setStartFresh(true);
  };

  const pressClear = () => {
    setDisplay("0");
    setStoredValue(null);
    setPendingSign(null);
    setStartFresh(true);
  };

  const pressPlusMinus = () => {
    if (hasError || display === "0") return;
    setDisplay(String(parseFloat(display) * -1));
  };

  const handleClick = (label) => {
    if (label === "=") {
      pressEquals();
    } else if (["+", "-", "x", "/"].includes(label)) {
      pressSign(label);
    } else if (label === ".") {
      pressDot();
    } else {
      pressNumber(label);
    }
  };

  return (
    <div className="app">
      <div className="app__main calculator">
        <div className="calculator__screen" role="status" aria-label="Calculator display">
          {display}
        </div>

        <div className="calculator__row">
          <button type="button" className="btn calculator__wide" onClick={pressClear}>
            Clear
          </button>
          <button type="button" className="btn" aria-label="Change sign" onClick={pressPlusMinus}>
            +/-
          </button>
        </div>

        <div className="calculator__grid">
          {buttons.map((row) =>
            row.map((label) => (
              <button
                type="button"
                key={label}
                aria-label={spokenNames[label]}
                className={"btn calculator__key " + (label === "=" ? "btn--primary" : "")}
                onClick={() => handleClick(label)}
              >
                {label}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
