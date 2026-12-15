export function isEmpty(value) {
  return String(value ?? "").trim() === "";
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const labels = ["Too weak", "Weak", "Okay", "Good", "Strong"];
  return { score, label: labels[score] };
}

export function validateRegistration(values) {
  const errors = {};

  if (isEmpty(values.fullName)) errors.fullName = "Full name is required.";
  else if (values.fullName.trim().length < 3) errors.fullName = "Name needs at least 3 characters.";

  if (isEmpty(values.email)) errors.email = "Email is required.";
  else if (!isValidEmail(values.email)) errors.email = "Enter a valid email like name@example.com.";

  const age = Number(values.age);
  if (isEmpty(values.age)) errors.age = "Age is required.";
  else if (!Number.isInteger(age) || age < 13 || age > 120) errors.age = "Age must be between 13 and 120.";

  if (values.role === "") errors.role = "Please choose a role.";

  if (values.password === "") errors.password = "Password is required.";
  else if (values.password.length < 8) errors.password = "Use at least 8 characters.";
  else if (!/[A-Z]/.test(values.password) || !/[0-9]/.test(values.password))
    errors.password = "Add a capital letter and a number.";

  if (values.confirmPassword !== values.password) errors.confirmPassword = "The passwords do not match.";
  if (!values.terms) errors.terms = "You must accept the terms.";

  return errors;
}

export function validateLogin(values) {
  const errors = {};
  if (!isValidEmail(values.email)) errors.email = "Enter a valid email.";
  if (values.password === "") errors.password = "Password is required.";
  return errors;
}

export function validateProduct(values) {
  const errors = {};
  if (values.title.trim().length < 3) errors.title = "Title needs at least 3 characters.";
  if (values.category.trim() === "") errors.category = "Category is required.";
  if (!(Number(values.price) > 0)) errors.price = "Price must be more than 0.";
  if (!Number.isInteger(Number(values.stock)) || values.stock === "" || Number(values.stock) < 0) {
    errors.stock = "Stock must be a whole number, 0 or more.";
  }
  return errors;
}

export function validateNote({ title, body }) {
  if (!title.trim()) return "Please add a title before saving.";
  if (title.length > 60) return "Keep titles under 60 characters.";
  if (body.length > 2000) return "Note is too long.";
  return "";
}
