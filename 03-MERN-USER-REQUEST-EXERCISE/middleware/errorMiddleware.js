// throw new AppError(404, "Request not found") from anywhere
class AppError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;
  let errors = err.errors;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
    errors = undefined;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  } else if (statusCode === 500) {
    console.error(err);
    message = "Internal server error";
    errors = undefined;
  }

  res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = { AppError, notFound, errorHandler };