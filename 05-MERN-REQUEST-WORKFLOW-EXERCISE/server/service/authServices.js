const User = require("../model/userSchema");

const registerUserService = async ({ name, email, password, age }) => {
  if (email) {
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      const err = new Error("Email already exists");
      err.statusCode = 409;
      throw err;
    }
  }

  const user = await User.create({
    name,
    email,
    password,
    age,
    role: "USER",
  });

  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};

const loginUserService = async ({ email, password }) => {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password"
  );
  if (!user) {
    const err = new Error("User not found with this email");
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error("Incorrect password");
    err.statusCode = 401;
    throw err;
  }

  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};

module.exports = { registerUserService, loginUserService };
