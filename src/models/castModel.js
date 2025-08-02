import mongoose from "mongoose";

// 👤 Cast Schema
const castSchema = new mongoose.Schema(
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
    character: {
      type: String,
      trim: true,
    },
    profile_path: {
      type: String,
    },
    popularity: {
      type: Number,
      default: 0,
    },
    gender: {
      type: Number,
      enum: [0, 1, 2], // 0: Not specified, 1: Female, 2: Male
      default: 0,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

const Cast = mongoose.model("Cast", castSchema);
export default Cast;
