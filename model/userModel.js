const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");
const crypto = require("crypto");
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please tell us your name!"],
  },

  email: {
    type: String,
    required: [true, "Please provide your email"],
    unique: true,
    lowerCase: true,
    validate: [validator.isEmail, "please Provide a valid email"],
  },

  photo: {
    type: String,
    default: "default.jpg",
  },

  role: {
    type: String,
    enum: ["user", "guide", "lead-guide", "admin"],
    default: "user",
  },

  password: {
    type: String,
    required: [true, "please provide a password"],
    minlength: 8,
    select: false, // never show up in any output
  },

  active: {
    type: Boolean,
    default: true,
    select: false,
  },

  passwordConfirm: {
    type: String,
    required: [true, "please confirm a password"],
    validate: {
      // this only works in save
      validator: function (el) {
        return el === this.password; //true no error
      },
      message: "Passwords are not the same",
    },
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
});
//middlewares
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);

  this.passwordConfirm = undefined; // delete it
});

userSchema.pre("save", function () {
  // close this middleware if there is no password modified or the document is new
  if (!this.isModified("password") || this.isNew) return;

  this.passwordChangedAt = Date.now() - 1000; //will make sure that the token has created after the password changed
});

userSchema.pre(/^find/, function () {
  //this points to current qurey object
  // all documents with active value notEqual to false just show up
  this.find({ active: { $ne: false } });
});

userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword,
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.changedPasswordAfter = function (JWTTimeStamp) {
  if (this.passwordChangedAt) {
    const changedTimesStamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10,
    );
    return JWTTimeStamp < changedTimesStamp; // false means non changed
  }

  return false;
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const User = new mongoose.model("User", userSchema);

module.exports = User;
