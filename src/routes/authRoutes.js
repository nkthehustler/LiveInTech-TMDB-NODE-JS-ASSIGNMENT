import express from "express";
import { register, login, logout } from "../controllers/authController.js";

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post("/register", register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return JWT token
 * @access  Public
 */
router.post("/login", login);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user by clearing token (if cookie-based)
 * @access  Public (or Protected if token verification used)
 */
router.post("/logout", logout);

export default router;
