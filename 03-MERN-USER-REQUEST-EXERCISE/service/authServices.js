const bcrypt = require("bcryptjs");
const User = require("../model/userSchema");
const { AppError } = require("../middleware/errorMiddleware");

const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

const toSafeUser = (user) => {
  const { password, ...safe } = user.toObject();
  return safe;
};

const register = async ({ name, email, password, age }) => {
  if (typeof password !== "string" || !STRONG_PASSWORD.test(password)) {
    throw new AppError(400, "Validation failed", [
      "Password must be at least 8 characters with upper case, lower case and special character",
    ]);
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, age, role: "USER" });
  return toSafeUser(user);
};

const login = async ({ email, password }) => {
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new AppError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) {
    throw new AppError(404, "User not found with this email");
  }
  if (!(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, "Incorrect password");
  }
  return toSafeUser(user);
};

module.exports = { register, login };
