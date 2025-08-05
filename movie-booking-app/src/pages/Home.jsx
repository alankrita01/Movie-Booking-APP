import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { 
  fetchMovies, 
  fetchGenres, 
  setSelectedGenre, 
  setSelectedLanguage,
  setSelectedCity 
} from '../store/slices/movieSlice';

const Home = () => {
  const dispatch = useDispatch();
  const { 
    movies, 
    genres, 
    loading, 
    error, 
    searchQuery,
    selectedGenre,
    selectedLanguage,
    selectedCity 
  } = useSelector((state) => state.movies);

  const [showFilters, setShowFilters] = useState(false);

  const languages = [
    { code: '', name: 'All Languages' },
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'ta', name: 'Tamil' },
    { code: 'te', name: 'Telugu' },
    { code: 'ml', name: 'Malayalam' },
  ];

  const cities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'
  ];

  useEffect(() => {
    dispatch(fetchMovies({ page: 1 }));
    dispatch(fetchGenres());
  }, [dispatch]);

  const handleGenreChange = (genreId) => {
    dispatch(setSelectedGenre(genreId));
    // In a real app, you'd filter movies by genre
  };

  const handleLanguageChange = (languageCode) => {
    dispatch(setSelectedLanguage(languageCode));
    // In a real app, you'd filter movies by language
  };

  const handleCityChange = (city) => {
    dispatch(setSelectedCity(city));
  };

  const getMovieRating = (rating) => {
    const stars = Math.round(rating / 2); // Convert 10-scale to 5-scale
    return '★'.repeat(stars) + '☆'.repeat(5 - stars);
  };

  const getImageUrl = (posterPath) => {
    return posterPath 
      ? `https://image.tmdb.org/t/p/w500${posterPath}`
      : '/placeholder-movie.jpg';
  };

  if (loading && movies.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
              <div className="w-full h-96 bg-gray-300"></div>
              <div className="p-4">
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-3 bg-gray-300 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Movies</h2>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => dispatch(fetchMovies({ page: 1 }))}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Popular Movies'}
          </h1>
          <p className="text-gray-600">Book your favorite movies in {selectedCity}</p>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="mt-4 md:mt-0 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
          </svg>
          <span>Filters</span>
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* City Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <select
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {/* Genre Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Genre</label>
              <select
                value={selectedGenre}
                onChange={(e) => handleGenreChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Genres</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Language Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {languages.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Movie Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {movies.map((movie) => (
          <div key={movie.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <Link to={`/movie/${movie.id}`} className="block">
              <div className="relative">
                <LazyLoadImage
                  src={getImageUrl(movie.poster_path)}
                  alt={movie.title}
                  effect="blur"
                  className="w-full h-96 object-cover"
                  placeholder={<div className="w-full h-96 bg-gray-300 animate-pulse"></div>}
                />
                
                {/* Rating Badge */}
                <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                  {movie.vote_average.toFixed(1)}⭐
                </div>

                {/* Release Year Badge */}
                <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-sm">
                  {new Date(movie.release_date).getFullYear()}
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 text-lg mb-2 line-clamp-2">
                  {movie.title}
                </h3>
                
                <div className="flex items-center justify-between mb-2">
                  <span className="text-yellow-500 text-sm">
                    {getMovieRating(movie.vote_average)}
                  </span>
                  <span className="text-gray-500 text-sm">
                    {movie.vote_count} reviews
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                  {movie.overview}
                </p>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">
                    {movie.adult ? 'A' : 'U/A'}
                  </span>
                  
                  <Link
                    to={`/book/${movie.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      {movies.length > 0 && (
        <div className="text-center mt-8">
          <button 
            onClick={() => dispatch(fetchMovies({ page: 2, query: searchQuery }))}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading...' : 'Load More Movies'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;