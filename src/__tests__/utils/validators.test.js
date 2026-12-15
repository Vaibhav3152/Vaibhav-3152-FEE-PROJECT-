import {
  isEmpty,
  isValidEmail,
  getPasswordStrength,
  validateRegistration,
  validateLogin,
  validateProduct,
  validateNote,
} from "../../utils/validators.js";

describe("basic validators", () => {
  test.each([["", true], ["   ", true], ["a", false], [0, false], [null, true], [undefined, true]])(
    "isEmpty(%p) is %p",
    (value, expected) => {
      expect(isEmpty(value)).toBe(expected);
    }
  );

  test.each([
    ["name@example.com", true],
    ["a.b+c@sub.domain.org", true],
    ["no-at-sign.com", false],
    ["two@@example.com", false],
    ["spaces in@example.com", false],
    ["missing@dot", false],
    ["", false],
  ])("isValidEmail(%p) is %p", (value, expected) => {
    expect(isValidEmail(value)).toBe(expected);
  });
});

describe("getPasswordStrength", () => {
  test("scores an empty / short password as too weak", () => {
    expect(getPasswordStrength("")).toEqual({ score: 0, label: "Too weak" });
    expect(getPasswordStrength("abc")).toEqual({ score: 0, label: "Too weak" });
  });

  test("adds one point for each rule that is met", () => {
    expect(getPasswordStrength("abcdefgh").score).toBe(1); // length
    expect(getPasswordStrength("abcdefgH").score).toBe(2); // + upper and lower case
    expect(getPasswordStrength("abcdefH1").score).toBe(3); // + digit
    expect(getPasswordStrength("abcdeH1!")).toEqual({ score: 4, label: "Strong" });
  });
});

describe("validateRegistration", () => {
  const valid = {
    fullName: "Ada Lovelace",
    email: "ada@example.com",
    age: "36",
    role: "developer",
    password: "Secret123",
    confirmPassword: "Secret123",
    terms: true,
  };

  test("accepts a fully valid form", () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  test("reports every empty required field", () => {
    const errors = validateRegistration({ fullName: "", email: "", age: "", role: "", password: "", confirmPassword: "", terms: false });
    expect(Object.keys(errors).sort()).toEqual(["age", "email", "fullName", "password", "role", "terms"]);
  });

  test("rejects a short name, bad email and out-of-range age", () => {
    const errors = validateRegistration({ ...valid, fullName: "Al", email: "nope", age: "12" });
    expect(errors.fullName).toMatch(/at least 3/);
    expect(errors.email).toMatch(/valid email/);
    expect(errors.age).toMatch(/between 13 and 120/);
    expect(validateRegistration({ ...valid, age: "121" }).age).toBeDefined();
    expect(validateRegistration({ ...valid, age: "20.5" }).age).toBeDefined();
  });

  test("checks the password rules in order", () => {
    expect(validateRegistration({ ...valid, password: "Ab1", confirmPassword: "Ab1" }).password).toMatch(/8 characters/);
    expect(validateRegistration({ ...valid, password: "alllowercase", confirmPassword: "alllowercase" }).password).toMatch(/capital letter and a number/);
  });

  test("requires both passwords to match", () => {
    expect(validateRegistration({ ...valid, confirmPassword: "Different1" }).confirmPassword).toMatch(/do not match/);
  });
});

describe("validateLogin", () => {
  test("accepts an email and a password", () => {
    expect(validateLogin({ email: "a@b.co", password: "x" })).toEqual({});
  });

  test("rejects a bad email and an empty password", () => {
    expect(validateLogin({ email: "bad", password: "" })).toEqual({
      email: "Enter a valid email.",
      password: "Password is required.",
    });
  });
});

describe("validateProduct", () => {
  const valid = { title: "Phone", category: "tech", price: "9.99", stock: "5" };

  test("accepts a valid product", () => {
    expect(validateProduct(valid)).toEqual({});
    expect(validateProduct({ ...valid, stock: "0" })).toEqual({});
  });

  test.each([
    [{ title: "ab" }, "title"],
    [{ category: "  " }, "category"],
    [{ price: "0" }, "price"],
    [{ price: "-3" }, "price"],
    [{ price: "abc" }, "price"],
    [{ stock: "" }, "stock"],
    [{ stock: "-1" }, "stock"],
    [{ stock: "2.5" }, "stock"],
  ])("rejects %p (error on %s)", (change, field) => {
    expect(validateProduct({ ...valid, ...change })[field]).toBeDefined();
  });
});

describe("validateNote", () => {
  test("returns an empty string for a good note", () => {
    expect(validateNote({ title: "Shopping", body: "milk" })).toBe("");
  });

  test("rejects an empty title, a long title and a long body", () => {
    expect(validateNote({ title: "  ", body: "" })).toMatch(/add a title/);
    expect(validateNote({ title: "x".repeat(61), body: "" })).toMatch(/under 60/);
    expect(validateNote({ title: "ok", body: "x".repeat(2001) })).toMatch(/too long/);
  });
});
