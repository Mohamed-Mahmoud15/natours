const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const APIFeatures = require("../utils/apiFeatures");
//delete
exports.deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const document = await Model.findByIdAndDelete(req.params.id);

    if (!document) {
      return next(new AppError(`There is no document found with that ID`, 404));
    }

    return res.status(204).json({
      status: "success",
      data: null,
    });
  });

//create
exports.createOne = (Model) =>
  catchAsync(async (req, res) => {
    const document = await Model.create(req.body);

    res.status(201).json({
      status: "success",
      document,
    });
  });

//update

exports.updateOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const document = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!document) {
      return next(new AppError(`There is no document found with that ID`, 404));
    }

    res.status(200).json({
      status: "success",
      message: "updated",
      data: {
        document,
      },
    });
  });

exports.getOne = (Model, popOptions) =>
  catchAsync(async (req, res) => {
    let qurey = Model.findById(req.params.id);

    if (popOptions) query = qurey.populate(popOptions);

    const document = await qurey;

    if (!document) {
      return next(new AppError("There is no document found with that ID", 404));
    }

    res.status(200).json({
      status: "success",
      document,
    });
  });

exports.getAll = (Model) =>
  catchAsync(async (req, res) => {
    //To Allow for nested get reviews on tour
    let filter = {};
    if (req.params.tourId) filter = { tour: req.params.tourId };
    //API Features
    const queryObj = req.aliasQuery || req.query;
    const features = new APIFeatures(Model.find(filter), queryObj)

      .filter()
      .sort()
      .limiting()
      .pagination();

    const doc = await features.query;

    res.status(200).json({
      status: "success",
      results: doc.length,
      data: {
        doc,
      },
    });
  });
