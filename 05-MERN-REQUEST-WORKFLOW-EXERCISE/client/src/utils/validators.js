const VALID_LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

export const validateRequestForm = ({
  loanType,
  amount,
  tenureMonths,
  purpose,
}) => {
  const errors = [];

  if (!loanType || !VALID_LOAN_TYPES.includes(loanType)) {
    errors.push("Loan type must be HOME, PERSONAL, EDUCATION, or VEHICLE");
  }

  const numAmount = Number(amount);
  if (amount === "" || amount === null || amount === undefined || Number.isNaN(numAmount)) {
    errors.push("Amount is required");
  } else if (numAmount < 10000 || numAmount > 10000000) {
    errors.push("Amount must be between 10,000 and 10,000,000");
  }

  const numTenure = Number(tenureMonths);
  if (
    tenureMonths === "" ||
    tenureMonths === null ||
    tenureMonths === undefined ||
    Number.isNaN(numTenure)
  ) {
    errors.push("Tenure in months is required");
  } else if (!Number.isInteger(numTenure)) {
    errors.push("Tenure must be a whole number");
  } else if (numTenure < 6 || numTenure > 360) {
    errors.push("Tenure must be between 6 and 360 months");
  }

  const trimmedPurpose = typeof purpose === "string" ? purpose.trim() : "";
  if (!trimmedPurpose) {
    errors.push("Purpose is required");
  } else if (trimmedPurpose.length < 10 || trimmedPurpose.length > 200) {
    errors.push("Purpose must be between 10 and 200 characters");
  }

  return errors;
};

export const validateRegisterForm = ({ name, email, password, age }) => {
  const errors = [];
  if (!name || !name.trim()) errors.push("Name is required");
  if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.push("Please provide a valid email address");
  }
  if (
    !password ||
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(password)
  ) {
    errors.push(
      "Password must be 8+ characters with uppercase, lowercase, and special character"
    );
  }
  const numAge = Number(age);
  if (!age || Number.isNaN(numAge) || numAge < 18) {
    errors.push("Age must be 18 or above");
  }
  return errors;
};

export const extractApiError = (err) => {
  if (!err.response) {
    return {
      status: null,
      message: "Cannot reach the server. Please try again.",
      errors: [],
    };
  }
  return {
    status: err.response.status,
    message: err.response.data?.message || "Something went wrong",
    errors: err.response.data?.errors || [],
  };
};
