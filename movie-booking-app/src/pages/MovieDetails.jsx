import { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMovieDetails, clearSelectedMovie } from '../store/slices/movieSlice';
import { setSelectedMovie, resetBooking } from '../store/slices/bookingSlice';
import { LazyLoadImage } from 'react-lazy-load-image-component';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedMovie, loading, error } = useSelector((state) => state.movies);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(fetchMovieDetails(id));
    }

    return () => {
      dispatch(clearSelectedMovie());
    };
  }, [id, dispatch]);

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/book/${id}` } } });
      return;
    }

    dispatch(resetBooking());
    dispatch(setSelectedMovie(selectedMovie));
    navigate(`/book/${id}`);
  };

  const getImageUrl = (posterPath) => {
    return posterPath 
      ? `https://image.tmdb.org/t/p/w500${posterPath}`
      : '/placeholder-movie.jpg';
  };

  const getBackdropUrl = (backdropPath) => {
    return backdropPath 
      ? `https://image.tmdb.org/t/p/w1280${backdropPath}`
      : '/placeholder-backdrop.jpg';
  };

  const formatRuntime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="relative">
          <div className="w-full h-96 bg-gray-300 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="w-full lg:w-1/3">
              <div className="w-full h-96 bg-gray-300 rounded-lg animate-pulse"></div>
            </div>
            <div className="flex-1 space-y-4">
              <div className="h-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Movie</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link 
            to="/"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!selectedMovie) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Movie Not Found</h2>
          <Link 
            to="/"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Backdrop */}
      <div className="relative">
        <div 
          className="w-full h-96 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: `url(${getBackdropUrl(selectedMovie.backdrop_path)})` 
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
        
        {/* Movie Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">{selectedMovie.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-lg">
              <span className="bg-yellow-500 text-black px-3 py-1 rounded font-semibold">
                ⭐ {selectedMovie.vote_average.toFixed(1)}
              </span>
              <span>{new Date(selectedMovie.release_date).getFullYear()}</span>
              {selectedMovie.runtime && <span>{formatRuntime(selectedMovie.runtime)}</span>}
              <span className="bg-red-600 px-3 py-1 rounded">
                {selectedMovie.adult ? 'A' : 'U/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Movie Poster */}
          <div className="w-full lg:w-1/3">
            <div className="sticky top-24">
              <LazyLoadImage
                src={getImageUrl(selectedMovie.poster_path)}
                alt={selectedMovie.title}
                effect="blur"
                className="w-full rounded-lg shadow-lg"
              />
              
              {/* Book Now Button */}
              <button
                onClick={handleBookNow}
                className="w-full mt-6 bg-red-600 text-white py-4 rounded-lg text-xl font-semibold hover:bg-red-700 transition-colors"
              >
                Book Tickets
              </button>
              
              {!isAuthenticated && (
                <p className="text-center text-gray-600 mt-2 text-sm">
                  Please <Link to="/login" className="text-blue-600 hover:underline">login</Link> to book tickets
                </p>
              )}
            </div>
          </div>

          {/* Movie Information */}
          <div className="flex-1">
            {/* Synopsis */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Synopsis</h2>
              <p className="text-gray-700 text-lg leading-relaxed">
                {selectedMovie.overview}
              </p>
            </section>

            {/* Movie Details */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="font-semibold text-gray-600 mb-2">Release Date</h3>
                  <p className="text-gray-800">
                    {new Date(selectedMovie.release_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="font-semibold text-gray-600 mb-2">Runtime</h3>
                  <p className="text-gray-800">
                    {selectedMovie.runtime ? formatRuntime(selectedMovie.runtime) : 'N/A'}
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="font-semibold text-gray-600 mb-2">Rating</h3>
                  <p className="text-gray-800">
                    {selectedMovie.vote_average.toFixed(1)}/10 ({selectedMovie.vote_count} votes)
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="font-semibold text-gray-600 mb-2">Language</h3>
                  <p className="text-gray-800">
                    {selectedMovie.original_language?.toUpperCase() || 'N/A'}
                  </p>
                </div>
                
                {selectedMovie.budget > 0 && (
                  <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="font-semibold text-gray-600 mb-2">Budget</h3>
                    <p className="text-gray-800">{formatCurrency(selectedMovie.budget)}</p>
                  </div>
                )}
                
                {selectedMovie.revenue > 0 && (
                  <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="font-semibold text-gray-600 mb-2">Box Office</h3>
                    <p className="text-gray-800">{formatCurrency(selectedMovie.revenue)}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Genres */}
            {selectedMovie.genres && selectedMovie.genres.length > 0 && (
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Genres</h2>
                <div className="flex flex-wrap gap-2">
                  {selectedMovie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Cast */}
            {selectedMovie.cast && selectedMovie.cast.length > 0 && (
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Cast</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {selectedMovie.cast.map((actor) => (
                    <div key={actor.id} className="text-center">
                      <LazyLoadImage
                        src={
                          actor.profile_path
                            ? `https://image.tmdb.org/t/p/w185${actor.profile_path}`
                            : '/placeholder-person.jpg'
                        }
                        alt={actor.name}
                        effect="blur"
                        className="w-full h-32 object-cover rounded-lg mb-2"
                      />
                      <h3 className="font-semibold text-sm text-gray-800">{actor.name}</h3>
                      <p className="text-xs text-gray-600">{actor.character}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Production Companies */}
            {selectedMovie.production_companies && selectedMovie.production_companies.length > 0 && (
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Production</h2>
                <div className="flex flex-wrap gap-4">
                  {selectedMovie.production_companies.map((company) => (
                    <div key={company.id} className="flex items-center space-x-2 bg-white p-3 rounded-lg shadow">
                      {company.logo_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${company.logo_path}`}
                          alt={company.name}
                          className="h-8 object-contain"
                        />
                      )}
                      <span className="text-gray-800 font-medium">{company.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;