const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [
        /^\S+@\S+\.\S+$/,
        "Please enter a valid email address",
      ],
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[0-9]{10}$/, "Invalid mobile number"],
    },

    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },

    // Authentication
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    // Role Based Access
    role: {
      type: String,
      enum: [
        "Admin",
        "Fleet Manager",
        "Driver",
        "Safety Officer",
        "Financial Analyst",
      ],
      default: "Driver",
      index: true,
    },

    department: {
      type: String,
      trim: true,
      default: "",
    },

    designation: {
      type: String,
      trim: true,
      default: "",
    },

    // Profile
    profileImage: {
      type: String,
      default: "",
    },

    // Account Status
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    isVerified: {
      type: Boolean,
      default: true,
    },

    // Security
    lastLogin: {
      type: Date,
    },

    passwordChangedAt: {
      type: Date,
    },

    // Soft Delete
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// ==============================
// Password Hashing
// ==============================

userSchema.pre("save", async function (next) {

  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(
    this.password,
    salt
  );

  next();

});

// ==============================
// Compare Password
// ==============================

userSchema.methods.comparePassword = async function (
  enteredPassword
) {
  return await bcrypt.compare(
    enteredPassword,
    this.password
  );
};

// ==============================
// Virtual
// ==============================

userSchema.virtual("fullRole").get(function () {
  return `${this.role} - ${this.department}`;
});

module.exports = mongoose.model("User", userSchema);