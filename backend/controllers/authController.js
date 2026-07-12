const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// =====================================================
// REGISTER USER
// =====================================================

const registerUser = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    employeeId,
    password,
    department,
    designation,
    role,
    profileImage,
  } = req.body;

  // Required Field Validation
  if (
    !name ||
    !email ||
    !phone ||
    !employeeId ||
    !password ||
    !department ||
    !designation ||
    !role
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required fields.",
    });
  }

  // Check Existing Email
  const emailExists = await User.findOne({ email });

  if (emailExists) {
    return res.status(400).json({
      success: false,
      message: "Email already registered.",
    });
  }

  // Check Employee ID
  const employeeExists = await User.findOne({
    employeeId,
  });

  if (employeeExists) {
    return res.status(400).json({
      success: false,
      message: "Employee ID already exists.",
    });
  }

  // Check Phone
  const phoneExists = await User.findOne({
    phone,
  });

  if (phoneExists) {
    return res.status(400).json({
      success: false,
      message: "Phone number already exists.",
    });
  }

  // Create User
  const user = await User.create({
    name,
    email,
    phone,
    employeeId,
    password,
    department,
    designation,
    role,
    profileImage,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully.",
    token: generateToken(user._id),

    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      employeeId: user.employeeId,
      role: user.role,
      department: user.department,
      designation: user.designation,
      profileImage: user.profileImage,
    },
  });
});

// =====================================================
// LOGIN USER
// =====================================================

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  // Get User with Password
  const user = await User.findOne({
    email,
  }).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  // Account Status
  if (!user.isActive || user.status === "Inactive") {
    return res.status(403).json({
      success: false,
      message: "Your account is inactive.",
    });
  }

  // Password Match
  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  // Update Last Login
  user.lastLogin = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    message: "Login successful.",

    token: generateToken(user._id),

    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      employeeId: user.employeeId,
      role: user.role,
      department: user.department,
      designation: user.designation,
      profileImage: user.profileImage,
      lastLogin: user.lastLogin,
    },
  });
});

// =====================================================
// GET CURRENT USER PROFILE
// =====================================================

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// =====================================================
// GET USER BY ID (ADMIN)
// =====================================================

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// =====================================================
// GET ALL USERS
// =====================================================

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    totalUsers: users.length,
    users,
  });
});

// =====================================================
// UPDATE PROFILE
// =====================================================

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const {
    name,
    phone,
    department,
    designation,
    profileImage,
  } = req.body;

  if (phone && phone !== user.phone) {
    const phoneExists = await User.findOne({
      phone,
      _id: { $ne: user._id },
    });

    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: "Phone number already exists.",
      });
    }
  }

  user.name = name || user.name;
  user.phone = phone || user.phone;
  user.department = department || user.department;
  user.designation = designation || user.designation;
  user.profileImage =
    profileImage || user.profileImage;

  await user.save();

  res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    user,
  });
});

// ======================================================
// CHANGE PASSWORD
// ======================================================

const changePassword = asyncHandler(async (req, res) => {

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        res.status(400);
        throw new Error("Please provide current and new password.");
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        res.status(404);
        throw new Error("User not found.");
    }

    const isMatch = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!isMatch) {
        res.status(400);
        throw new Error("Current password is incorrect.");
    }

    const salt = await bcrypt.genSalt(10);

    user.password = await bcrypt.hash(
        newPassword,
        salt
    );

    await user.save();

    res.status(200).json({
        success: true,
        message: "Password changed successfully.",
    });

});

// ======================================================
// LOGOUT USER
// ======================================================

const logoutUser = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Logged out successfully.",
    });

});

// ======================================================
// SOFT DELETE USER
// ======================================================

const deleteUser = asyncHandler(async (req, res) => {

    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error("User not found.");
    }

    user.status = "Inactive";

    await user.save();

    res.status(200).json({
        success: true,
        message: "User deactivated successfully.",
    });

});

// ======================================================
// UPDATE USER ROLE
// ======================================================

const updateUserRole = asyncHandler(async (req, res) => {

    const { role } = req.body;

    const allowedRoles = [
        "Admin",
        "Fleet Manager",
        "Driver",
        "Safety Officer",
        "Financial Analyst",
    ];

    if (!allowedRoles.includes(role)) {
        res.status(400);
        throw new Error("Invalid role.");
    }

    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error("User not found.");
    }

    user.role = role;

    await user.save();

    res.status(200).json({
        success: true,
        message: "User role updated successfully.",
        data: user,
    });

});

// ======================================================
// USER ANALYTICS
// ======================================================

const userAnalytics = asyncHandler(async (req, res) => {

    const totalUsers = await User.countDocuments();

    const activeUsers = await User.countDocuments({
        status: "Active",
    });

    const inactiveUsers = await User.countDocuments({
        status: "Inactive",
    });

    const roleWiseUsers = await User.aggregate([
        {
            $group: {
                _id: "$role",
                total: {
                    $sum: 1,
                },
            },
        },
        {
            $sort: {
                total: -1,
            },
        },
    ]);

    res.status(200).json({

        success: true,

        analytics: {

            totalUsers,

            activeUsers,

            inactiveUsers,

            roleWiseUsers,

        },

    });

});

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    updateProfile,
    logoutUser,
    getAllUsers,
    getUserById,
    changePassword,
    deleteUser,
    updateUserRole,
    userAnalytics,
};