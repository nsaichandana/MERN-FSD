const {
  registerUserService,
  loginUserService,
} = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  maxAge: 24 * 60 * 60 * 1000,
});

const register = async (req, res, next) => {
  try {
    const user = await registerUserService(req.body);
    const token = generateToken(user._id);

    res.cookie("token", token, getCookieOptions());
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await loginUserService(req.body);
    const token = generateToken(user._id);

    res.cookie("token", token, getCookieOptions());
    res.status(200).json({
      success: true,
      message: "Login successful (cookie set)",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
    data: null,
  });
};

const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: req.user,
  });
};

module.exports = { register, login, logout, getMe };
