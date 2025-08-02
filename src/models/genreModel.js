import mongoose from "mongoose";

// 🏷️ Genre Schema
const genreSchema = new mongoose.Schema(
  {
    tmdbId: {
      type: Number,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true, // 📅 createdAt, updatedAt
  }
);

const Genre = mongoose.model("Genre", genreSchema);
export default Genre;
