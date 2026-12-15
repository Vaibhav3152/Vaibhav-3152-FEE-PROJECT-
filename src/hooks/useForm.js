import { useState } from "react";

export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errors = validate(values);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((old) => ({ ...old, [name]: type === "checkbox" ? checked : value }));
  };

  const handleBlur = (e) => {
    setTouched((old) => ({ ...old, [e.target.name]: true }));
  };

  const getError = (name) => (touched[name] || submitted ? errors[name] || "" : "");

  const handleSubmit = (onValidSubmit) => (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (isValid) onValidSubmit(values);
  };

  const reset = () => {
    setValues(initialValues);
    setTouched({});
    setSubmitted(false);
  };

  const fieldProps = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: getError(name),
  });

  return { values, errors, isValid, getError, fieldProps, handleChange, handleBlur, handleSubmit, reset };
}
