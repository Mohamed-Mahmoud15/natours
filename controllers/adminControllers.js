const Tour = require("../model/tourModel");
const User = require("../model/userModel");
const Review = require("../model/reviewModel");
const Booking = require("../model/bookingModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const resources = {
  tours: {
    Model: Tour,
    fields: ["name", "price"],
    info: (d) => d.difficulty,
  },
  users: {
    Model: User,
    fields: ["name", "email", "role"],
    info: () => "",
  },
  reviews: {
    Model: Review,
    fields: ["review", "rating"],
    info: (d) => (d.user ? d.user.name : "Deleted user"),
  },
  bookings: {
    Model: Booking,
    fields: ["price", "paid"],
    info: (d) =>
      `${d.user ? d.user.name : "?"} - ${d.tour ? d.tour.name : "?"}`,
  },
};

exports.getManagePage = catchAsync(async (req, res, next) => {
  const name = req.params.resource;
  if (!Object.keys(resources).includes(name))
    return next(new AppError("Page not found", 404));

  const { Model, fields, info } = resources[name];
  const docs = await Model.find().limit(100);

  res.status(200).render("manage", {
    title: `Manage ${name}`,
    name,
    fields,
    rows: docs.map((d) => ({
      id: d.id,
      info: info(d),
      values: fields.map((f) => ({ key: f, value: d[f] })),
    })),
  });
});
