import mongoose from "mongoose";

// 🎬 Movie Schema
const movieSchema = new mongoose.Schema(
  {
    tmdbId: {
      type: Number,
      unique: true,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    original_title: {
      type: String,
      trim: true,
    },
    overview: {
      type: String,
      default: "",
    },
    release_date: {
      type: String,
    },
    genres: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Genre",
      },
    ],
    cast: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Cast",
      },
    ],
    popularity: {
      type: Number,
      default: 0,
    },
    vote_average: {
      type: Number,
      default: 0,
    },
    vote_count: {
      type: Number,
      default: 0,
    },
    revenue: {
      type: Number,
      default: 0,
    },
    poster_path: {
      type: String,
    },
    backdrop_path: {
      type: String,
    },
    original_language: {
      type: String,
    },
  },
  {
    timestamps: true, // 📅 createdAt & updatedAt
  }
);

const Movie = mongoose.model("Movie", movieSchema);
export default Movie;
