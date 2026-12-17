const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { AppError } = require("./errorMiddleware");

const protect = async (req, res, next) => {
  const token = req.cookies && req.cookies.token;
  if (!token) throw new AppError(401, "Not authorized, please login");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(401, "Token expired, please login again");
    }
    throw new AppError(401, "Invalid token");
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError(401, "User no longer exists");

  req.user = user;
  next();
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError(403, `Access denied: ${roles.join(" or ")} role required`);
  }
  next();
};

module.exports = { protect, authorizeRoles };
