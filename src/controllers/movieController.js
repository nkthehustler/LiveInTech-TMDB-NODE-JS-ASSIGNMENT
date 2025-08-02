import Movie from "../models/movieModel.js";
import Genre from "../models/genreModel.js";
import Cast from "../models/castModel.js";

import {
  fetchDiscoverMovies,
  fetchMovieDetails,
  fetchMovieCast,
} from "../services/fetchTMDB.js";
import mongoose from "mongoose";

/**
 * @desc    Seed movies (with genres & cast) from TMDB or fallback
 * @route   POST /api/movies/seed
 * @access  Protected
 */
export const seedMovies = async (req, res) => {
  try {
    const movies = await fetchDiscoverMovies();

    for (const movie of movies) {
      const exists = await Movie.findOne({ tmdbId: movie.id });
      if (exists) continue;

      const details = await fetchMovieDetails(movie.id);
      const castArr = await fetchMovieCast(movie.id);

      const genreIds = [];
      for (let g of details.genres || []) {
        const genre = await Genre.findOneAndUpdate(
          { tmdbId: g.id },
          { tmdbId: g.id, name: g.name },
          { upsert: true, new: true }
        );
        genreIds.push(genre._id);
      }

      const castIds = [];
      for (let c of castArr) {
        const cast = await Cast.findOneAndUpdate(
          { tmdbId: c.id },
          {
            tmdbId: c.id,
            name: c.name,
            character: c.character,
            profile_path: c.profile_path,
            popularity: c.popularity,
            gender: c.gender,
          },
          { upsert: true, new: true }
        );
        castIds.push(cast._id);
      }

      await Movie.create({
        tmdbId: details.id,
        title: details.title,
        original_title: details.original_title,
        overview: details.overview,
        poster_path: details.poster_path,
        backdrop_path: details.backdrop_path,
        release_date: details.release_date,
        genres: genreIds,
        cast: castIds,
        popularity: details.popularity,
        vote_average: details.vote_average,
        vote_count: details.vote_count,
        revenue: details.revenue ?? 0,
        original_language: details.original_language,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Movies seeded successfully",
    });
  } catch (err) {
    console.error("❌ Error while seeding:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

/**
 * @desc    Get movies list with filters, search, pagination, sorting
 * @route   GET /api/movies
 * @access  Public
 */
export const getMovies = async (req, res) => {
  try {
    // Query params
    const {
      page = 1,
      limit = 10,
      search = "",
      genre,
      without_genres,
      sort_by = "popularity",
      order = "desc",
      year,
    } = req.query;

    const pageNum = Math.max(parseInt(page, 10), 1);
    const perPage = Math.max(parseInt(limit, 10), 1);

    // Build filters
    const filter = {};

    // Search by title (case-insensitive)
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { original_title: { $regex: search, $options: "i" } },
      ];
    }

    // Year filter (from release_date)
    if (year) {
      const start = `${year}-01-01`;
      const end = `${year}-12-31`;
      filter.release_date = { $gte: start, $lte: end };
    }

    // Genre inclusion: accepts comma-separated names or ObjectIds
    if (genre) {
      const genreList = genre.split(",").map((g) => g.trim());
      const resolvedGenreIds = [];
      for (const g of genreList) {
        if (mongoose.isValidObjectId(g)) {
          resolvedGenreIds.push(new mongoose.Types.ObjectId(g));
        } else {
          const doc = await Genre.findOne({ name: new RegExp(`^${g}$`, "i") });
          if (doc) resolvedGenreIds.push(doc._id);
        }
      }
      if (resolvedGenreIds.length) {
        filter.genres = { $in: resolvedGenreIds };
      }
    }

    // Genre exclusion
    if (without_genres) {
      const withoutList = without_genres.split(",").map((g) => g.trim());
      const excludeGenreIds = [];
      for (const g of withoutList) {
        if (mongoose.isValidObjectId(g)) {
          excludeGenreIds.push(new mongoose.Types.ObjectId(g));
        } else {
          const doc = await Genre.findOne({ name: new RegExp(`^${g}$`, "i") });
          if (doc) excludeGenreIds.push(doc._id);
        }
      }
      if (excludeGenreIds.length) {
        filter.genres = filter.genres
          ? { $in: filter.genres.$in, $nin: excludeGenreIds }
          : { $nin: excludeGenreIds };
      }
    }

    // Search by cast name: expand filter to include movies where cast member matches
    if (search) {
      // find cast IDs matching search term
      const matchingCasts = await Cast.find({
        name: { $regex: search, $options: "i" },
      }).select("_id");
      if (matchingCasts.length) {
        const castIds = matchingCasts.map((c) => c._id);
        // merge with existing $or if exists
        if (filter.$or) {
          filter.$or.push({ cast: { $in: castIds } });
        } else {
          filter.cast = { $in: castIds };
        }
      }
    }

    // Sorting
    const sortFieldsAllowed = [
      "popularity",
      "vote_average",
      "vote_count",
      "release_date",
      "revenue",
      "title",
    ];
    let sortField = sort_by;
    if (!sortFieldsAllowed.includes(sortField)) sortField = "popularity";
    const sortOrder = order.toLowerCase() === "asc" ? 1 : -1;
    const sortObj = { [sortField]: sortOrder };

    // Query execution with pagination
    const movies = await Movie.find(filter)
      .sort(sortObj)
      .skip((pageNum - 1) * perPage)
      .limit(perPage)
      .populate("genres")
      .populate("cast");

    const total = await Movie.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      perPage,
      totalPages: Math.ceil(total / perPage),
      data: movies,
    });
  } catch (err) {
    console.error("❌ Error in getMovies:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * @desc    Get single movie with populated genres & cast
 * @route   GET /api/movies/:id
 * @access  Public
 */
export const getMovieById = async (req, res) => {
  try {
    const movieId = req.params.id;

    if (!mongoose.isValidObjectId(movieId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid movie ID format" });
    }

    const movie = await Movie.findById(movieId)
      .populate("genres")
      .populate("cast");

    if (!movie) {
      return res
        .status(404)
        .json({ success: false, message: "Movie not found" });
    }

    return res.status(200).json({
      success: true,
      data: movie,
    });
  } catch (error) {
    console.error("❌ Error in getMovieById:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
