import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "../hooks/useForm.js";
import { useAuth, AUTH_DEMO_WARNING } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Field from "../components/ui/Field.jsx";
import LoggedInNotice from "../components/LoggedInNotice.jsx";
import { validateRegistration, getPasswordStrength } from "../utils/validators.js";

const roles = [
  { value: "student", label: "Student" },
  { value: "developer", label: "Developer" },
  { value: "designer", label: "Designer" },
];

const startValues = { fullName: "", email: "", age: "", role: "", password: "", confirmPassword: "", terms: false };

export default function RegisterPage() {
  const form = useForm(startValues, validateRegistration);
  const { user, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  if (user) {
    return <LoggedInNotice />;
  }

  const strength = getPasswordStrength(form.values.password);

  const createAccount = (values) => {
    setIsSubmitting(true);
    setFormError("");

    setTimeout(() => {
      const result = register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        age: Number(values.age),
        role: values.role,
        password: values.password,
      });

      setIsSubmitting(false);

      if (!result.ok) {
        setFormError(result.message);
        return;
      }

      showToast("Account created. Welcome!", "success");
      navigate("/dashboard");
    }, 600);
  };

  const fieldProps = form.fieldProps;

  return (
    <div className="narrow">
      <h1>Create an account</h1>
      <p className="hint">Already registered? <Link to="/register/login">Log in</Link></p>

      <p className="demo-notice" role="note">{AUTH_DEMO_WARNING}</p>

      {formError && <p className="form-alert" role="alert">{formError}</p>}

      <form onSubmit={form.handleSubmit(createAccount)} noValidate className="form-grid">
        <Field label="Full name" autoComplete="name" {...fieldProps("fullName")} />
        <Field label="Email" type="email" autoComplete="email" {...fieldProps("email")} />
        <Field label="Age" type="number" {...fieldProps("age")} />
        <Field label="I am a..." as="select" options={roles} {...fieldProps("role")} />
        <Field label="Password" type={showPassword ? "text" : "password"} autoComplete="new-password" hint="8+ characters, a capital letter and a number." {...fieldProps("password")} />

        {form.values.password !== "" && (
          <div aria-live="polite" data-testid="strength">
            <div className="meter"><div className={"meter__fill meter__fill--" + strength.score} style={{ width: strength.score * 25 + "%" }}></div></div>
            <span className="hint">Strength: {strength.label}</span>
          </div>
        )}

        <Field label="Repeat password" type={showPassword ? "text" : "password"} autoComplete="new-password" {...fieldProps("confirmPassword")} />

        <label className="checkbox-label">
          <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
          Show passwords
        </label>

        <Field label="I accept the terms" type="checkbox" {...fieldProps("terms")} checked={form.values.terms} />

        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </div>
  );
}
