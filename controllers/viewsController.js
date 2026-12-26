const Booking = require("../model/bookingModel");
const Review = require("../model/reviewModel");
const Tour = require("../model/tourModel");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
exports.getOverview = catchAsync(async (req, res) => {
  //1. get tour data from collection
  const tours = await Tour.find();
  //2. build template

  //3.Render that template using tour data from 1
  res.status(200).render("overview", {
    title: "All  Tours",
    tours,
  });
});

exports.getTour = catchAsync(async (req, res, next) => {
  //1.get the data , for the requsted tour includeing reviews and guides
  const tour = await Tour.findOne({ slug: req.params.slug }).populate({
    path: "reviews",
    fileds: "review rating user",
  });

  if (!tour) {
    return next(new AppError("there is no tour with that name", 404));
  }
  //2.get the template
  let canReview = false;
  if (res.locals.user) {
    const filter = { user: res.locals.user.id, tour: tour.id };
    const booked = await Booking.exists(filter);
    const reviewed = await Review.exists(filter);
    canReview = Boolean(booked && !reviewed);
  }
  res.status(200).render("tour", {
    title: `${tour.name.toUpperCase} Tour`,
    tour,
    canReview,
  });
});

exports.getLoginForm = (req, res) => {
  res.status(200).render("login", {
    title: "Log into your account",
  });
};

exports.getAccountInfo = (req, res) => {
  res.status(200).render("account", {
    title: "Your Account",
  });
};

exports.getMyTours = catchAsync(async (req, res, next) => {
  //1.Find all bookings
  const bookings = await Booking.find({ user: req.user.id });
  //2.find tours with the returned id's
  const tourIDs = bookings.map((el) => el.tour);
  const tours = await Tour.find({ _id: { $in: tourIDs } }); // select all the tours that have id in tourIDs

  res.status(200).render("overview", {
    title: "My Tours",
    tours,
  });
});

exports.getSignupForm = (req, res) => {
  res.status(200).render("signup", { title: "Create your account" });
};

exports.getMyReviews = catchAsync(async (req, res, next) => {
  const reviews = await Review.find({ user: req.user.id }).populate({
    path: "tour",
    select: "name",
  });
  res.status(200).render("myReviews", { title: "My Reviews", reviews });
});

exports.alerts = (req, res, next) => {
  if (req.query.alert === "booking") {
    res.locals.alert = "Your booking was successful! Thank you.";
  }
  next();
};
