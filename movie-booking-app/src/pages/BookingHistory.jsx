import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const BookingHistory = () => {
  const { user } = useSelector((state) => state.auth);
  const { bookingHistory } = useSelector((state) => state.booking);
  const [filter, setFilter] = useState('all'); // all, upcoming, past
  const [sortBy, setSortBy] = useState('date-desc'); // date-desc, date-asc, title

  const filterBookings = () => {
    const now = new Date();
    let filtered = [...bookingHistory];

    // Apply filter
    switch (filter) {
      case 'upcoming':
        filtered = filtered.filter(booking => {
          const showDate = new Date(booking.date + ' ' + booking.showtime.time);
          return showDate > now;
        });
        break;
      case 'past':
        filtered = filtered.filter(booking => {
          const showDate = new Date(booking.date + ' ' + booking.showtime.time);
          return showDate <= now;
        });
        break;
      default:
        // Show all bookings
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case 'date-asc':
        filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case 'date-desc':
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      case 'title':
        filtered.sort((a, b) => a.movie.title.localeCompare(b.movie.title));
        break;
      default:
        break;
    }

    return filtered;
  };

  const formatDateTime = (date, time) => {
    const bookingDate = new Date(date);
    const options = { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return `${bookingDate.toLocaleDateString('en-US', options)} at ${time}`;
  };

  const getBookingStatus = (booking) => {
    const now = new Date();
    const showDate = new Date(booking.date + ' ' + booking.showtime.time);
    
    if (showDate > now) {
      return { status: 'upcoming', color: 'text-green-600', bg: 'bg-green-100' };
    } else {
      return { status: 'completed', color: 'text-gray-600', bg: 'bg-gray-100' };
    }
  };

  const filteredBookings = filterBookings();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Bookings</h1>
          <p className="text-gray-600">
            Welcome back, {user?.displayName || user?.email}! Here are your movie bookings.
          </p>
        </div>

        {/* Filters and Sort */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Bookings</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort by</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="date-desc">Date (Newest First)</option>
                  <option value="date-asc">Date (Oldest First)</option>
                  <option value="title">Movie Title</option>
                </select>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} found
            </div>
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No bookings found</h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? "You haven't made any bookings yet." 
                : `No ${filter} bookings found.`}
            </p>
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Book a Movie
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredBookings.map((booking) => {
              const statusInfo = getBookingStatus(booking);
              return (
                <div key={booking.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                      {/* Booking Info */}
                      <div className="flex-1">
                        <div className="flex items-start space-x-4">
                          {/* Movie Poster */}
                          <div className="flex-shrink-0">
                            <img
                              src={
                                booking.movie.poster_path
                                  ? `https://image.tmdb.org/t/p/w200${booking.movie.poster_path}`
                                  : '/placeholder-movie.jpg'
                              }
                              alt={booking.movie.title}
                              className="w-20 h-28 object-cover rounded-lg"
                            />
                          </div>

                          {/* Booking Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-xl font-bold text-gray-800 truncate">
                                {booking.movie.title}
                              </h3>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.bg} ${statusInfo.color}`}>
                                {statusInfo.status}
                              </span>
                            </div>
                            
                            <div className="space-y-1 text-sm text-gray-600">
                              <p>
                                <span className="font-medium">Booking ID:</span> MB{booking.id}
                              </p>
                              <p>
                                <span className="font-medium">Theater:</span> {booking.theater.name}
                              </p>
                              <p>
                                <span className="font-medium">Date & Time:</span> {formatDateTime(booking.date, booking.showtime.time)}
                              </p>
                              <p>
                                <span className="font-medium">Seats:</span> {booking.seats.map(seat => seat.id).join(', ')}
                              </p>
                              <p>
                                <span className="font-medium">Total Paid:</span> ₹{booking.totalPrice}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-4 lg:mt-0 lg:ml-6 flex flex-col space-y-2">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                          View Ticket
                        </button>
                        
                        {statusInfo.status === 'upcoming' && (
                          <>
                            <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                              Cancel Booking
                            </button>
                            <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                              Modify Seats
                            </button>
                          </>
                        )}
                        
                        {statusInfo.status === 'completed' && (
                          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                            Rate Movie
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex flex-wrap items-center justify-between text-xs text-gray-500">
                        <div>
                          Booked on {new Date(booking.bookingDate).toLocaleDateString()}
                        </div>
                        <div className="flex items-center space-x-4">
                          <span>{booking.seats.length} ticket{booking.seats.length !== 1 ? 's' : ''}</span>
                          <span>•</span>
                          <span>{booking.paymentDetails.method.toUpperCase()}</span>
                          <span>•</span>
                          <span className="text-green-600 font-medium">Confirmed</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-12 bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3 group-hover:bg-blue-200">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-800">Book New Ticket</h4>
                <p className="text-sm text-gray-600">Browse and book movies</p>
              </div>
            </Link>

            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-colors group">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3 group-hover:bg-gray-200">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-800">Help & Support</h4>
                <p className="text-sm text-gray-600">Get help with bookings</p>
              </div>
            </button>

            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-colors group">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3 group-hover:bg-gray-200">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-800">Refunds</h4>
                <p className="text-sm text-gray-600">Check refund status</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingHistory;