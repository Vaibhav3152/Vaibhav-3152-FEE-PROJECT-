function tidy(number) {
  return Number(number.toPrecision(12));
}

export function calculate(a, b, sign) {
  if (sign === "+") return tidy(a + b);
  if (sign === "-") return tidy(a - b);
  if (sign === "x") return tidy(a * b);
  if (sign === "/") return b === 0 ? "Error" : tidy(a / b);
  return b;
}
