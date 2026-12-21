
const express = require("express");
const router = express.Router();

const { body, validationResult } = require("express-validator");

const {
    registerUser,
    loginUser,
    getUserProfile
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

// Registration validation
const validateRegistration = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email address"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters"),

    (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        next();
    }
];

// Public routes
router.post("/register", validateRegistration, registerUser);
router.post("/login", loginUser);

// Protected route
router.get("/profile", protect, getUserProfile);

module.exports = router;
