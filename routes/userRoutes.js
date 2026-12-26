const express = require("express");
const {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  getMe,
  updateCurrentUser,
  uploadUserPhoto,
  resizeUserPhoto,
} = require("../controllers/userControllers");
const {
  signup,
  login,
  resetPassword,
  forgotPassword,
  updatePassword,
  protect,
  restrictTo,
  logout,
} = require("../controllers/authControllers");

//where you wanna save the images;

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/logout", logout);
router.post("/forgotPassword", forgotPassword);
router.patch("/resetPassword/:token", resetPassword);

//middleewares works in sequence will protect all routes comes after it
router.use(protect);

router.get("/me", getMe, getUser);
router.patch("/updateMyPassword", updatePassword);
router.patch("/updateMe", uploadUserPhoto, resizeUserPhoto, updateCurrentUser);

router.use(restrictTo("admin"));

router.delete("/deleteMe", deleteUser);
router.route("/").get(getAllUsers);
router.route("/:id").get(getUser).patch(updateUser).delete(deleteUser);

module.exports = router;
