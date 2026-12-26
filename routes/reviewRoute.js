const express = require("express");
const { protect, restrictTo } = require("../controllers/authControllers");
const {
  getAllReviews,
  createReview,
  deleteReview,
  updateReview,
  getReview,
  checkReviewOwner,
  checkIfBooked,
} = require("../controllers/reviewsControllers");

const router = express.Router({ mergeParams: true });

router.use(protect);

router
  .route("/")
  .get(getAllReviews)
  .post(restrictTo("user"), checkIfBooked, createReview);

router
  .route("/:id")
  .get(getReview)
  .patch(restrictTo("admin", "user"), checkReviewOwner, updateReview)
  .delete(restrictTo("admin", "user"), checkReviewOwner, deleteReview);

module.exports = router;
