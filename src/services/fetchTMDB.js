import axios from "axios";
import fs from "fs/promises";
import path from "path";

// ✅ Environment Config
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;
const headers = { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` };
const __dirname = path.resolve();

/**
 * 🔄 Load fallback data from local JSON files
 * @param {string} file - Filename in /src/utils
 * @returns {Promise<Object>} - Parsed JSON content
 */
const loadFromFallback = async (file) => {
  try {
    const filePath = path.join(process.cwd(), "src", "utils", file);
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("❌ Error in loadFromFallback:", err.message);
    throw err;
  }
};

/**
 * 🎬 Fetch movies from TMDB discover endpoint (or fallback)
 * @returns {Promise<Array>} - Array of movie objects
 */
export const fetchDiscoverMovies = async () => {
  try {
    let allMovies = [];

    for (let page = 1; page <= 25; page++) {
      const res = await axios.get(
        `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&page=${page}`,
        { headers }
      );
      allMovies.push(...res.data.results);
    }

    return allMovies;
  } catch (err) {
    console.log("❌ Discover fetch failed. Using fallback.");
    const fallback = await loadFromFallback("discover.json");
    return fallback.results || [];
  }
};

/**
 * 📄 Fetch detailed info for a movie by TMDB ID (or fallback)
 * @param {number} id - TMDB Movie ID
 * @returns {Promise<Object|null>} - Movie detail object
 */
export const fetchMovieDetails = async (id) => {
  try {
    const res = await axios.get(`https://api.themoviedb.org/3/movie/${id}`, {
      headers,
    });
    return res.data;
  } catch (err) {
    console.log("❌ Detail fetch failed. Using fallback.");
    const fallback = await loadFromFallback("movieDetails.json");
    return fallback.find((m) => m.id === id) || null;
  }
};

/**
 * 👤 Fetch top cast members for a movie by TMDB ID (or fallback)
 * @param {number} id - TMDB Movie ID
 * @returns {Promise<Array>} - Array of cast members
 */
export const fetchMovieCast = async (id) => {
  try {
    const res = await axios.get(
      `https://api.themoviedb.org/3/movie/${id}/credits`,
      { headers }
    );
    return res.data.cast.slice(0, 10); // Top 10
  } catch (err) {
    console.log("❌ Cast fetch failed. Using fallback.");
    const fallback = await loadFromFallback("castDetails.json");
    const match = fallback.find((m) => m.id === id);
    return match?.cast || [];
  }
};
