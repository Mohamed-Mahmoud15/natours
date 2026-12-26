const express = require("express");
const reviewRouter = require("../routes/reviewRoute");
const authControllers = require("../controllers/authControllers");
const {
  getTour,
  createTour,
  getAllTours,
  deleteTour,
  updateTour,
  aliasingTours,
  Aggregation,
  getMonthlyPlan,
  getToursWithin,
  getDistances,
  uploadTourImages,
  resizeTourImages,
} = require("../controllers/tourControllers");
const router = express.Router();
// router.param("id",);
router.route("/top-5-cheap").get(aliasingTours, getAllTours);
router.route("/tour-stats").get(Aggregation);
router
  .route("/montly-plan/:year")
  .get(
    authControllers.protect,
    authControllers.restrictTo("admin", "lead-guide", "guide"),
    getMonthlyPlan,
  );

router.route("/distances/:latlng/unit/:unit").get(getDistances);

//geospatical Queries : finding Tours within Radius
router
  .route("/tours-within/:distance/center/:latlng/unit/:unit")
  .get(getToursWithin);

router
  .route("/")
  .get(getAllTours)
  .post(
    authControllers.protect,
    authControllers.restrictTo("admin", "lead-guide"),
    createTour,
  );
router
  .route("/:id")
  .get(getTour)
  .patch(
    authControllers.protect,
    authControllers.restrictTo("admin", "lead-guide"),
    uploadTourImages,
    resizeTourImages,
    updateTour,
  )
  .delete(
    authControllers.protect,
    authControllers.restrictTo("admin"),
    deleteTour,
  );
// nested routes
router.use("/:tourId/reviews", reviewRouter); // for this specifc url we need to use reviewRouter

module.exports = router;
