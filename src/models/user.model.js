// const mongoose = require("mongoose");

// const userSchema = new mongoose.Schema(
//   {
//     email: {
//       type: String,
//       required: true,
//       lowercase: true,
//       trim: true,
//       unique: true,
//     },

//     isVerified: {
//       type: Boolean,
//       default: false,
//     },

//     otp: String,
//     otpExpires: Date,

//     otpAttempts: {
//       type: Number,
//       default: 0,
//     },

//     otpResendCount: {
//       type: Number,
//       default: 0,
//     },

//     otpLastSentAt: Date,
//   },
//   { timestamps: true },
// );

// const user = mongoose.model("user", userSchema);

// module.exports = user;
// user.model.js

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // This hides password by default
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    lastLoginAt: {
      type: Date,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to check password
userSchema.methods.isPasswordMatch = async function (candidatePassword) {
  // Add validation to ensure both password and candidatePassword exist
  if (!candidatePassword || !this.password) {
    throw new Error("Password comparison requires both passwords");
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to generate password reset token
userSchema.methods.generatePasswordResetToken = function () {
  const crypto = require("crypto");
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

  return resetToken;
};

const User = mongoose.model("User", userSchema);

module.exports = User;