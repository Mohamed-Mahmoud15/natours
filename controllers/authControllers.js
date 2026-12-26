/*eslint-disable */
const { promisify } = require("util");
const User = require("../model/userModel");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const Email = require("../utils/email");
// create new user
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXP,
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000,
    ),
    //secure: https
    httpOnly: true,
  };
  if (process.env.NODE_ENV === "production") cookieOptions.secure = true;
  res.cookie("jwt", token, cookieOptions);

  user.password = undefined; // delete password from output

  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
};

exports.signup = catchAsync(async (req, res, next) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
  });

  const url = `${req.protocol}://${req.get("host")}/me`;
  await new Email(newUser, url).sendWelcome();

  createSendToken(newUser, 201, res);
});

exports.logout = (req, res) => {
  res.cookie("jwt", "loggedOut", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ status: "success" });
};

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  //1. check if email and password are exist
  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }
  //2. check if user exist && password is correct
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect email or password", 401));
  }

  //3. send token

  createSendToken(user, 200, res);
});

// Only for renderedd pages , no erros
exports.isLoggedIn = async (req, res, next) => {
  //1. getting token and check if it's exist
  let token;
  if (req.cookies.jwt) {
    try {
      token = req.cookies.jwt;

      //2.verfication token
      const decoded = await promisify(jwt.verify)(
        token,
        process.env.JWT_SECRET,
      );
      //3.check if user still exist
      const freshUser = await User.findById(decoded.id);

      if (!freshUser) return next();
      //4.check if user changed password after the token was issued
      if (freshUser.changedPasswordAfter(decoded.iat)) {
        return next();
      }
      //There is a logged in users
      res.locals.user = freshUser; // pass user to pug templates
      return next();
    } catch (err) {
      return next();
    }
  }
  next();
};

exports.protect = catchAsync(async (req, res, next) => {
  //1. getting token and check if it's exist
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }
  if (!token)
    return next(
      new AppError("You are not logged in please log in to get access", 401),
    );
  //2.verfication token
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  //3.check if user still exist
  const freshUser = await User.findById(decoded.id);

  if (!freshUser)
    return next(
      new AppError("the user belong to this token no longer exist", 401),
    );
  //4.check if user changed password after the token was issued
  if (freshUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError("User recently changed passord! please log in again", 401),
    );
  }
  //5.Access to protected route
  req.user = freshUser;
  res.locals.user = freshUser;
  next();
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("you do not have permission to perform this action", 401),
      );
    }
    next();
  };
};

exports.forgotPassword = catchAsync(async (req, res, next) => {
  //1. get user based on posted email
  const user = await User.findOne({ email: req.body.email });

  if (!user) return next(new AppError("there is no user with this email", 401));
  //2.generate random token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false }); // deactivate all validate in our schema
  //3.send it via email
  const resetURL = `${req.protocol}://${req.get("host")}/api/v1/users/resetPassword/${resetToken}`;
  try {
    await new Email(user, resetURL).sendPasswordReset();
    res.status(200).json({
      status: "success",
      message: "Token sent to email",
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new AppError(
        "there was an error sending the email , try again later",
        500,
      ),
    );
  }
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  //1. get user based on token
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  //2.if token has not expired and there is a user
  if (!user) return next(new AppError("Token is invalid or has expired", 400));

  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save(); // we use save to validate with passwords not update

  //3.update changedpassword for the user
  //4.log the user in sendJWT
  createSendToken(user, 200, res);
});
//Update password for current login users
exports.updatePassword = catchAsync(async (req, res, next) => {
  //1.get user from collection
  const user = await User.findById(req.user.id).select("+password");
  //2.ask for the current password before update
  if (!(await user.correctPassword(req.body.passwordCurrent, user.password)))
    return next(new AppError("You 're current Password is wrong", 401));
  //3.if pass is correct update it
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;

  await user.save(); //user.findByIdAndUpdate will not work as intented
  //4.log user in, sendJWT
  createSendToken(user, 200, res);
});
