import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "../hooks/useForm.js";
import { useAuth, AUTH_DEMO_WARNING } from "../context/AuthContext.jsx";
import Field from "../components/ui/Field.jsx";
import LoggedInNotice from "../components/LoggedInNotice.jsx";
import { validateLogin } from "../utils/validators.js";

export default function LoginPage() {
  const form = useForm({ email: "", password: "" }, validateLogin);
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState("");

  if (user) {
    return <LoggedInNotice />;
  }

  const logIn = (values) => {
    const result = login(values.email.trim(), values.password);

    if (result.ok) {
      navigate("/dashboard");
    } else {
      setFormError(result.message);
    }
  };

  const fieldProps = form.fieldProps;

  return (
    <div className="narrow">
      <h1>Log in</h1>
      <p className="hint">No account yet? <Link to="/register">Create one</Link></p>

      <p className="demo-notice" role="note">{AUTH_DEMO_WARNING}</p>

      {formError && <p className="form-alert" role="alert">{formError}</p>}

      <form onSubmit={form.handleSubmit(logIn)} noValidate className="form-grid">
        <Field label="Email" type="email" autoComplete="email" {...fieldProps("email")} />
        <Field label="Password" type="password" autoComplete="current-password" {...fieldProps("password")} />
        <button type="submit" className="btn btn--primary">Log in</button>
      </form>
    </div>
  );
}
