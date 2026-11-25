// Validation rules for the Login and Registration forms.
// Each check returns an error message, or undefined when the value is fine.
// These run in the browser for quick feedback. Later we run the same rules
// on the server too, because browser checks can be bypassed.

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues {
  fullName: string;
  email: string;
  phone: string;
  employeeId: string;
  password: string;
  confirmPassword: string;
}

// A map of field name -> error message. Only fields with a problem appear.
export type LoginErrors = Partial<Record<keyof LoginValues, string>>;
export type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPLOYEE_ID_PATTERN = /^[A-Za-z0-9-]{3,20}$/;
const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/;

function checkEmail(raw: string): string | undefined {
  const email = raw.trim();
  if (email === "") return "Enter your email address";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address";
  }
  return undefined;
}

export function checkFullName(raw: string): string | undefined {
  const name = raw.trim();
  if (name === "") return "Enter your full name";
  if (name.length < 2 || name.length > 60) {
    return "Name must be 2 to 60 characters";
  }
  if (/\d/.test(name)) return "Name can't contain numbers";
  return undefined;
}

export function checkPhone(raw: string): string | undefined {
  // Allow spaces, dashes and an optional +91 at the start.
  const compact = raw.replace(/[\s-]/g, "");
  if (compact === "") return "Enter your mobile number";
  const digits = compact.startsWith("+91") ? compact.slice(3) : compact;
  if (!INDIAN_MOBILE_PATTERN.test(digits)) {
    return "Enter a valid 10-digit mobile number";
  }
  return undefined;
}

// Employee ID is optional: blank is fine, but if given it must look right.
export function checkEmployeeId(raw: string): string | undefined {
  const id = raw.trim();
  if (id === "") return undefined;
  if (!EMPLOYEE_ID_PATTERN.test(id)) {
    return "Employee ID must be 3 to 20 letters, numbers or hyphens";
  }
  return undefined;
}

// Rules for choosing a NEW password (registration only).
// We don't trim passwords: spaces are allowed and count as characters.
function checkNewPassword(password: string): string | undefined {
  if (password === "") return "Create a password";
  if (password.length < 8) return "Use at least 8 characters";
  if (password.length > 64) return "Use 64 characters or fewer";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Include at least one letter and one number";
  }
  return undefined;
}

function checkConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (confirmPassword === "") return "Confirm your password";
  if (confirmPassword !== password) return "Passwords do not match";
  return undefined;
}

export function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};

  const emailError = checkEmail(values.email);
  if (emailError) errors.email = emailError;

  // At login we only require that something was typed.
  if (values.password === "") errors.password = "Enter your password";

  return errors;
}

export function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};

  const fullNameError = checkFullName(values.fullName);
  if (fullNameError) errors.fullName = fullNameError;

  const emailError = checkEmail(values.email);
  if (emailError) errors.email = emailError;

  const phoneError = checkPhone(values.phone);
  if (phoneError) errors.phone = phoneError;

  const employeeIdError = checkEmployeeId(values.employeeId);
  if (employeeIdError) errors.employeeId = employeeIdError;

  const passwordError = checkNewPassword(values.password);
  if (passwordError) errors.password = passwordError;

  const confirmError = checkConfirmPassword(
    values.password,
    values.confirmPassword,
  );
  if (confirmError) errors.confirmPassword = confirmError;

  return errors;
}