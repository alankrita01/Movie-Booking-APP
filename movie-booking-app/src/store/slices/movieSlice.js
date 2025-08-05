import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_KEY = '4e44d9029b1270a757cddc766a1bcb63'; // Free TMDB API key
const BASE_URL = 'https://api.themoviedb.org/3';

// Async thunks for API calls
export const fetchMovies = createAsyncThunk(
  'movies/fetchMovies',
  async ({ page = 1, query = '' }) => {
    const endpoint = query 
      ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&page=${page}`
      : `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`;
    
    const response = await axios.get(endpoint);
    return response.data;
  }
);

export const fetchMovieDetails = createAsyncThunk(
  'movies/fetchMovieDetails',
  async (movieId) => {
    const [movieResponse, creditsResponse] = await Promise.all([
      axios.get(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`),
      axios.get(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}`)
    ]);
    
    return {
      ...movieResponse.data,
      cast: creditsResponse.data.cast.slice(0, 10), // Top 10 cast members
    };
  }
);

export const fetchGenres = createAsyncThunk(
  'movies/fetchGenres',
  async () => {
    const response = await axios.get(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
    return response.data.genres;
  }
);

const movieSlice = createSlice({
  name: 'movies',
  initialState: {
    movies: [],
    selectedMovie: null,
    genres: [],
    loading: false,
    error: null,
    totalPages: 1,
    currentPage: 1,
    searchQuery: '',
    selectedGenre: '',
    selectedLanguage: '',
    selectedCity: 'Mumbai', // Default city
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedGenre: (state, action) => {
      state.selectedGenre = action.payload;
    },
    setSelectedLanguage: (state, action) => {
      state.selectedLanguage = action.payload;
    },
    setSelectedCity: (state, action) => {
      state.selectedCity = action.payload;
    },
    clearSelectedMovie: (state) => {
      state.selectedMovie = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch movies
      .addCase(fetchMovies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.movies = action.payload.results;
        state.totalPages = action.payload.total_pages;
        state.currentPage = action.payload.page;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch movie details
      .addCase(fetchMovieDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovieDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedMovie = action.payload;
      })
      .addCase(fetchMovieDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch genres
      .addCase(fetchGenres.fulfilled, (state, action) => {
        state.genres = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedGenre,
  setSelectedLanguage,
  setSelectedCity,
  clearSelectedMovie,
  clearError,
} = movieSlice.actions;

export default movieSlice.reducer;