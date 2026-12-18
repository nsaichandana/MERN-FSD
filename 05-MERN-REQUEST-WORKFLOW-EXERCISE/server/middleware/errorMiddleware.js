const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || undefined;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((val) => val.message);
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid request id";
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
