import express from "express";
import {
  seedMovies,
  getMovies,
  getMovieById,
} from "../controllers/movieController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @route   POST /api/movies/seed
 * @desc    Seed TMDB movies into database
 * @access  Private (requires token)
 */
router.post("/seed", protect, seedMovies);

/**
 * @route   GET /api/movies
 * @desc    Fetch all movies (with optional filters: search, genre, pagination)
 * @access  Public
 */
router.get("/", getMovies);

/**
 * @route   GET /api/movies/:id
 * @desc    Fetch a single movie by its MongoDB ID
 * @access  Public
 */
router.get("/:id", getMovieById);

export default router;
