const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

export function validateRegister(values) {
  const errors = {};

  if (!values.name?.trim()) {
    errors.name = "Name is required";
  }

  if (!values.email?.trim()) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password) {
    errors.password = "Password is required";
  } else if (!STRONG_PASSWORD.test(values.password)) {
    errors.password =
      "Password must be at least 8 characters with upper case, lower case and special character";
  }

  if (!values.age) {
    errors.age = "Age is required";
  } else if (!Number.isInteger(Number(values.age)) || Number(values.age) < 18) {
    errors.age = "Age must be at least 18";
  }

  return errors;
}

export function validateLogin(values) {
  const errors = {};

  if (!values.email?.trim()) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password) {
    errors.password = "Password is required";
  }

  return errors;
}
