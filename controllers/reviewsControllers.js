const Booking = require("../model/bookingModel");
const Review = require("../model/reviewModel");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const factory = require("./handlerFactory");

exports.setTourUserIds = (req, res, next) => {
  //allow nested routes
  if (!req.body.tour) req.body.tour = req.params.tourId;
  if (!req.body.user) req.body.user = req.user.id;
  next();
};

exports.getAllReviews = factory.getAll(Review);
exports.getReview = factory.getOne(Review);
exports.createReview = factory.createOne(Review);
exports.deleteReview = factory.deleteOne(Review);
exports.updateReview = factory.updateOne(Review);

exports.checkReviewOwner = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError("Review not found", 404));

  const isOwner = review.user.id === req.user.id;
  if (!isOwner && req.user.role !== "admin")
    return next(new AppError("You can only edit your own reviews", 403));

  delete req.body.user;
  delete req.body.tour;
  next();
});

exports.checkIfBooked = catchAsync(async (req, res, next) => {
  const tour = req.params.tourId || req.body.tour;
  const booked = await Booking.exists({ user: req.user.id, tour });
  if (!booked)
    return next(new AppError("You can only review tours you booked", 403));

  req.body.tour = tour;
  req.body.user = req.user.id;
  next();
});
