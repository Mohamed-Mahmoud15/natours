const express = require("express");
const bookingControllers = require("../controllers/bookingControllers");
const { protect, restrictTo } = require("../controllers/authControllers");
const router = express.Router({ mergeParams: true });

router.use(protect);
router.get("/checkout-session/:tourId", bookingControllers.getCheckoutSession);
router.use(restrictTo("admin", "lead-guide"));

router
  .route("/")
  .get(bookingControllers.getAllBooking)
  .post(bookingControllers.createBooking);

router
  .route("/:id")
  .get(bookingControllers.getBooking)
  .patch(bookingControllers.updateBooking)
  .delete(bookingControllers.deleteBooking);
module.exports = router;
