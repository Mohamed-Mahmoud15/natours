const express = require("express");
const viewController = require("../controllers/viewsController");
const authController = require("../controllers/authControllers");
const bookingController = require("../controllers/bookingControllers");
const adminController = require("../controllers/adminControllers");

const router = express.Router();
router.use(viewController.alerts);
router.get(
  "/",
  bookingController.createBookingCheckout,
  authController.isLoggedIn,
  viewController.getOverview,
);

router.get(
  "/manage/:resource",
  authController.protect,
  authController.restrictTo("admin"),
  adminController.getManagePage,
);
router.get("/login", authController.isLoggedIn, viewController.getLoginForm);
router.get("/signup", authController.isLoggedIn, viewController.getSignupForm);
router.get("/tour/:slug", authController.isLoggedIn, viewController.getTour);
router.get("/me", authController.protect, viewController.getAccountInfo);
router.get("/my-tours", authController.protect, viewController.getMyTours);
router.get("/my-reviews", authController.protect, viewController.getMyReviews);
module.exports = router;
