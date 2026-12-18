/*
  What this file does:
  The SAFE brain of the calculator. It reads a text like "2 + 3 * 4" and gives back the answer (14).

  WHY NOT eval()?
  Your first calculator used eval(). eval() takes any text and RUNS it as code.
  If someone could get harmful text into it, the browser would run that text too (this is called "code injection").
  Your own notes in the old file said the same: "Avoid using eval() in real world projects".
  This parser only understands numbers and the four operators + - * /, so nothing else can ever run.
  It follows the same rules as eval did: * and / go before + and -, and a minus sign can also mean "negative"
  (so "2 * - 3" is -6).

  How it works, in two steps:
    1) tokenize: cut the text into pieces called tokens (a number, or an operator).
    2) parse:    read the tokens in order and calculate, following the order of operations.
*/

// The answer is either { ok: true, value } or { ok: false, error } (a short message to show the person).
export type CalcResult = { ok: true; value: number } | { ok: false; error: string };

// One piece of the text: a number or an operator.
type Operator = "+" | "-" | "*" | "/";
type Token = { kind: "number"; value: number } | { kind: "op"; value: Operator };

// Our own kind of error. We throw it when the calculation does not make sense, and we catch it at the bottom.
class CalcError extends Error {}

const GENERIC_ERROR = "Check the calculation.";

// Step 1: cut the text into tokens.
function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;

  while (index < text.length) {
    const char = text[index];

    // Spaces are ignored.
    if (char === " ") {
      index += 1;
      continue;
    }

    // An operator is a token on its own.
    if (char === "+" || char === "-" || char === "*" || char === "/") {
      tokens.push({ kind: "op", value: char });
      index += 1;
      continue;
    }

    // A number: digits with at most one dot, for example 12, 3.5, .5 or 5.
    if ((char >= "0" && char <= "9") || char === ".") {
      let end = index;
      let dots = 0;
      let digits = 0;
      while (end < text.length) {
        const next = text[end];
        if (next >= "0" && next <= "9") {
          digits += 1;
          end += 1;
        } else if (next === "." && dots === 0) {
          dots += 1;
          end += 1;
        } else {
          break;
        }
      }
      if (digits === 0) throw new CalcError(GENERIC_ERROR);
      tokens.push({ kind: "number", value: Number(text.slice(index, end)) });
      index = end;
      continue;
    }

    // Any other character is not allowed.
    throw new CalcError(GENERIC_ERROR);
  }

  return tokens;
}

// Step 2: calculate. We use three small functions, one for each level of the order of operations:
//   expression = terms joined by + or -
//   term       = unary values joined by * or /
//   unary      = an optional + or - sign, then a number
function calculate(tokens: Token[]): number {
  let position = 0; // which token we are reading now

  const peek = (): Token | undefined => tokens[position];

  function parseNumber(): number {
    const token = peek();
    if (token === undefined || token.kind !== "number") throw new CalcError(GENERIC_ERROR);
    position += 1;
    return token.value;
  }

  function parseUnary(): number {
    const token = peek();
    if (token !== undefined && token.kind === "op" && (token.value === "+" || token.value === "-")) {
      position += 1;
      const value = parseUnary();
      return token.value === "-" ? -value : value;
    }
    return parseNumber();
  }

  function parseTerm(): number {
    let value = parseUnary();
    for (;;) {
      const token = peek();
      if (token === undefined || token.kind !== "op" || (token.value !== "*" && token.value !== "/")) {
        return value;
      }
      position += 1;
      const right = parseUnary();
      if (token.value === "/" && right === 0) throw new CalcError("Cannot divide by zero.");
      value = token.value === "*" ? value * right : value / right;
    }
  }

  function parseExpression(): number {
    let value = parseTerm();
    for (;;) {
      const token = peek();
      if (token === undefined || token.kind !== "op" || (token.value !== "+" && token.value !== "-")) {
        return value;
      }
      position += 1;
      const right = parseTerm();
      value = token.value === "+" ? value + right : value - right;
    }
  }

  const result = parseExpression();

  // If tokens are left over, the text was not a clean calculation (for example "2 3").
  if (position < tokens.length) throw new CalcError(GENERIC_ERROR);

  return result;
}

// The one function the calculator uses.
export function evaluateExpression(text: string): CalcResult {
  try {
    const tokens = tokenize(text);
    if (tokens.length === 0) return { ok: false, error: "Type a calculation first." };

    const value = calculate(tokens);
    if (!Number.isFinite(value)) return { ok: false, error: "The number is too big." };

    return { ok: true, value };
  } catch (error) {
    // We only expect our own CalcError. Anything else gets the same friendly message.
    return { ok: false, error: error instanceof CalcError ? error.message : GENERIC_ERROR };
  }
}
