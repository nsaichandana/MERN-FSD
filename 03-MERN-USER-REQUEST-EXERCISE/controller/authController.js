const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
});

const register = async (req, res) => {
  const user = await authServices.register(req.body || {});
  res.status(201).json({ success: true, message: "User registered successfully", data: user });
};

const login = async (req, res) => {
  const user = await authServices.login(req.body || {});
  res.cookie("token", generateToken(user), { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 });
  res.status(200).json({ success: true, message: "Login successful", data: user });
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const me = (req, res) => {
  res.status(200).json({ success: true, message: "User fetched successfully", data: req.user });
};

module.exports = { register, login, logout, me };
