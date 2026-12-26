const AppError = require("../utils/AppError");

const sendErrorDev = (req, res, err) => {
  //API
  if (req.originalUrl.startsWith("/api")) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      error: err,
      stack: err.stack,
    });
    //Rendred Website
  } else {
    res.status(err.statusCode).render("error", {
      title: "Something went wrong!",
      msg: err.message,
    });
  }
};

const sendErrorProd = (req, res, err) => {
  //API
  if (req.originalUrl.startsWith("/api")) {
    if (err.isOpertaional) {
      res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    }

    console.error("ERROR💥", err);
    res.status(500).json({
      status: "error",
      message: "something Went Very Wrong",
    });
  }
  //Renderd Website
  //A) Operational, trusted erro: send message to a client
  if (err.isOpertaional) {
    res.status(err.statusCode).render("error", {
      title: "Something went wrong!",
      msg: err.message,
    });
  }
  //B) Programming or other unknows error : don't leak error details
  console.error("ERROR💥", err);

  res.status(err.statusCode).render("error", {
    title: "Something went wrong!",
    msg: "Please try again later",
  });
};

// handle INVALID DB ID ex.  /wwwwwwwwwwww
const handleCastError = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

const handleDuplicateError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  console.log(field);
  const value = err.keyValue[field];
  console.log(value);

  const message = `Duplicate value "${value}" for field "${field}". Please use another value.`;

  return new AppError(message, 400);
};

const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join(". ")}`;
  return new AppError(message, 400);
};

const handleJWTError = () =>
  new AppError("Invalid Token, please log in again", 401);

const handleJWTExpiredError = () =>
  new AppError("Your Token is Expired , please login again", 401);

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    return sendErrorDev(req, res, err);
  }

  let error = Object.create(err);
  error.message = err.message;

  if (err.name === "CastError") error = handleCastError(err);
  if (err.code === 11000) error = handleDuplicateError(err);
  if (err.name === "ValidationError") error = handleValidationError(err);
  if (err.name === "JsonWebTokenError") error = handleJWTError();
  if (err.name === "TokenExpiredError") error = handleJWTExpiredError();
  if (err.type === "entity.parse.failed")
    error = new AppError("Invalid JSON in request body", 400);

  sendErrorProd(req, res, error);
};
