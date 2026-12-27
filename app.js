/*eslint-disable */
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const hpp = require("hpp");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const compression = require("compression");
const AppError = require("./utils/AppError");
const globalErrorHandler = require("./controllers/errorController");
const cors = require("cors");
const app = express();
app.enable("trust proxy"); //for secure https
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));
//Implement Cors
app.use(cors()); // Allow-control-allow-origin *(Allow simple requests (get,post));

app.options("*", cors()); // another http method we need to respond to (complex request (PATCH, DELETE,PUT))

//serving static files
app.set("query parser", "extended");

const toursRouter = require("./routes/tourRoutes");
const usersRouter = require("./routes/userRoutes");
const reviewRoute = require("./routes/reviewRoute");
const viewRoute = require("./routes/viewRoutes");
const bookingRoute = require("./routes/bookingRoutes");
const bookingController = require("./controllers/bookingControllers");

const cookieParser = require("cookie-parser");
//Global middlewares
//1.Set security api
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        scriptSrc: ["'self'", "https://api.mapbox.com", "blob:"],
        scriptSrc: [
          "'self'",
          "https://api.mapbox.com",
          "https://cdnjs.cloudflare.com",
          "blob:",
        ],
        styleSrc: ["'self'", "https:", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:", "https://*.mapbox.com"],
        workerSrc: ["'self'", "blob:"],
        connectSrc: [
          "'self'",
          "https://api.mapbox.com",
          "https://events.mapbox.com",
          "https://*.tiles.mapbox.com",
        ],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
      },
    },
  }),
);
//2.set production environment
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));
//3. limit request from same api
const limiter = rateLimit({
  max: 100,
  windowM: 60 * 60 * 1000, // allow 100 request in one hour
  message: "Too many request from this ip please try again in an hour!",
});

app.use("/api", limiter);
//Body parser , reading data from body into req.body
app.use("/api", limiter);

// Stripe webhook: لازم الـ body الخام
app.post(
  "/webhook-checkout",
  express.raw({ type: "application/json" }),
  bookingController.webhookCheckout,
);

//Body parser
app.use(express.json({ limit: "10kb" }));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" })); //make express take the HTML FORM DATA and put it in req.body
app.use(cookieParser());
//Data sentiziation against no sql qurey injection
app.use(mongoSanitize());
//Data sentization against xss
app.use(xss());
//prevent parameter pollution
app.use(
  hpp({
    whitelist: [
      "duration",
      "ratingsQuantity",
      "ratingsAverage",
      "maxGroupSize",
      "difficulty",
      "price",
    ],
  }),
);

app.use(compression());
app.use(express.static(path.join(__dirname, "public")));
//Routes
app.use("/", viewRoute);
app.use("/api/v1/tours", toursRouter);
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/reviews", reviewRoute);
app.use("/api/v1/bookings", bookingRoute);

app.all("/{*splat}", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

module.exports = app;
