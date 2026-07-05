const Joi = require("joi");
const crypto = require("crypto");
const httpStatus = require("http-status");
const User = require("../models/user.model");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { tokenService, emailService } = require("../services");

// Single admin user credentials
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@tathastuentergy.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

/* ================= REGISTER ================= */
exports.register = {
  validation: {
    body: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
    }),
  },

  handler: catchAsync(async (req, res) => {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Email already registered");
    }

    const user = await User.create({ 
      email, 
      password,
      isVerified: false 
    });

    res.status(httpStatus.CREATED).json({
      success: true,
      message: "Registration successful",
      data: { 
        id: user._id, 
        email: user.email 
      },
    });
  }),
};

/* ================= LOGIN ================= */
// exports.login = {
//   validation: {
//     body: Joi.object({
//       email: Joi.string().email().required(),
//       password: Joi.string().required(),
//     }),
//   },

//   handler: catchAsync(async (req, res) => {
//     const { email, password } = req.body;

//     // Select password explicitly since it's hidden by default
//     const user = await User.findOne({ email }).select("+password");
    
//     if (!user) {
//       throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password");
//     }

//     // Verify password exists
//     if (!user.password) {
//       throw new ApiError(
//         httpStatus.INTERNAL_SERVER_ERROR, 
//         "Authentication error"
//       );
//     }

//     // Check password
//     const isPasswordValid = await user.isPasswordMatch(password);
    
//     if (!isPasswordValid) {
//       throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password");
//     }

//     // Update last login
//     user.lastLoginAt = new Date();
//     await user.save();

//     // Generate tokens
//     const tokens = await tokenService.generateAuthTokens(user);

//     res.json({
//       success: true,
//       message: "Login successful",
//       data: {
//         user: { 
//           id: user._id, 
//           email: user.email,
//           isVerified: user.isVerified
//         },
//         tokens,
//       },
//     });
//   }),
// };

/* ================= LOGIN ================= */
exports.login = {
  validation: {
    body: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    }),
  },

  handler: catchAsync(async (req, res) => {
    const { email, password } = req.body;

    // ✅ Block any email other than admin email
    if (email !== ADMIN_EMAIL) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    // ✅ Auto-create admin user in DB if not exists (first time only)
    let user = await User.findOne({ email: ADMIN_EMAIL }).select("+password");

    if (!user) {
      console.log("🌱 First time login - creating admin user...");
      user = await User.create({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        isVerified: true,
      });
      // Re-fetch with password after creation
      user = await User.findOne({ email: ADMIN_EMAIL }).select("+password");
      console.log("✅ Admin user created:", ADMIN_EMAIL);
    }

    if (!user.password) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Authentication error"
      );
    }

    // ✅ Check password
    const isPasswordValid = await user.isPasswordMatch(password);

    if (!isPasswordValid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    // ✅ Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // ✅ Generate tokens
    const tokens = await tokenService.generateAuthTokens(user);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          email: user.email,
          isVerified: user.isVerified,
        },
        tokens,
      },
    });
  }),
};

/* ================= FORGOT PASSWORD ================= */
exports.forgotPassword = {
  validation: {
    body: Joi.object({
      email: Joi.string().email().required(),
    }),
  },

  handler: catchAsync(async (req, res) => {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.json({
        success: true,
        message: "If email exists, reset link sent",
      });
    }

    // generate token
    const resetToken = user.generatePasswordResetToken(req.body.email);
    await user.save({ validateBeforeSave: false });

    // create URL ONCE
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    try {
      await emailService.sendResetPasswordEmail(
        user.email,
        resetUrl
      );

      res.json({
        success: true,
        message: "Password reset link sent",
      });
    } catch (error) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });

      console.error("EMAIL ERROR 👉", error);

      res.status(500).json({
        success: false,
        message: "Error sending email",
      });
    }
  }),
};


/* ================= RESET PASSWORD ================= */
exports.resetPassword = {
  validation: {
    body: Joi.object({
      token: Joi.string().required(),
      password: Joi.string().min(6).required(),
    }),
  },

  handler: catchAsync(async (req, res) => {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.body.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Token invalid or expired");
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({
      success: true,
      message: "Password reset successful",
    });
  }),
};  