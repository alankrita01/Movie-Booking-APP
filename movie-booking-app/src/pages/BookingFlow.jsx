import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { 
  setCurrentStep, 
  setSelectedTheater, 
  setSelectedDate, 
  setSelectedShowtime,
  setUserDetails,
  setPaymentDetails,
  completeBooking,
  resetBooking 
} from '../store/slices/bookingSlice';
import { fetchMovieDetails } from '../store/slices/movieSlice';
import SeatSelection from '../components/SeatSelection';
import useRealtimeSeats from '../hooks/useRealtimeSeats';
import { paymentService } from '../services/paymentService';

const BookingFlow = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { selectedMovie } = useSelector((state) => state.movies);
  const { 
    currentStep,
    selectedTheater,
    selectedDate,
    selectedShowtime,
    selectedSeats,
    userDetails,
    paymentDetails,
    totalPrice,
    theaters,
    showtimes,
    bookingHistory
  } = useSelector((state) => state.booking);

  const [localUserDetails, setLocalUserDetails] = useState(userDetails);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [totalAmountBreakdown, setTotalAmountBreakdown] = useState(null);

  // Enable real-time seat updates
  useRealtimeSeats(movieId, selectedTheater?.id, selectedShowtime);

  useEffect(() => {
    if (movieId && !selectedMovie) {
      dispatch(fetchMovieDetails(movieId));
    }
  }, [movieId, selectedMovie, dispatch]);

  useEffect(() => {
    // Load payment methods
    setPaymentMethods(paymentService.getPaymentMethods());
  }, []);

  useEffect(() => {
    // Calculate total amount when payment method or total price changes
    if (paymentMethod && totalPrice) {
      const breakdown = paymentService.calculateTotalAmount(totalPrice, paymentMethod);
      setTotalAmountBreakdown(breakdown);
    }
  }, [paymentMethod, totalPrice]);

  const handleNext = () => {
    if (currentStep < 5) {
      dispatch(setCurrentStep(currentStep + 1));
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      dispatch(setCurrentStep(currentStep - 1));
    }
  };

  const handleTheaterSelect = (theater) => {
    dispatch(setSelectedTheater(theater));
  };

  const handleDateSelect = (date) => {
    dispatch(setSelectedDate(date.toISOString().split('T')[0]));
  };

  const handleShowtimeSelect = (showtime) => {
    dispatch(setSelectedShowtime(showtime));
  };

  const handleUserDetailsSubmit = () => {
    dispatch(setUserDetails(localUserDetails));
    handleNext();
  };

  const handlePayment = async () => {
    setProcessing(true);
    
    try {
      // Create payment order
      const orderData = {
        amount: totalAmountBreakdown.totalAmount,
        currency: 'INR',
        receipt: `booking_${Date.now()}`,
        notes: {
          movieId,
          theaterId: selectedTheater.id,
          showtime: selectedShowtime.id,
          seats: selectedSeats.map(s => s.id).join(',')
        }
      };

      const order = await paymentService.createOrder(orderData);

      // Process payment
      const paymentData = {
        orderId: order.id,
        amount: totalAmountBreakdown.totalAmount,
        method: paymentMethod,
        currency: 'INR',
        notes: orderData.notes
      };

      const payment = await paymentService.processPayment(paymentData);

      // Verify payment
      await paymentService.verifyPayment(payment.id, `signature_${Date.now()}`);

      // Update booking with payment details
      dispatch(setPaymentDetails({ 
        method: paymentMethod, 
        status: 'completed',
        paymentId: payment.id,
        orderId: order.id,
        amount: totalAmountBreakdown.totalAmount
      }));
      
      dispatch(completeBooking());
      setProcessing(false);
    } catch (error) {
      console.error('Payment failed:', error);
      dispatch(setPaymentDetails({ 
        method: paymentMethod, 
        status: 'failed',
        error: error.message 
      }));
      setProcessing(false);
      
      // Show error message to user
      alert(`Payment failed: ${error.message}. Please try again.`);
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Select Theater & Showtime';
      case 2: return 'Choose Your Seats';
      case 3: return 'Enter Details';
      case 4: return 'Payment';
      case 5: return 'Booking Confirmed';
      default: return '';
    }
  };

  const canProceedFromStep1 = selectedTheater && selectedDate && selectedShowtime;
  const canProceedFromStep2 = selectedSeats.length > 0;
  const canProceedFromStep3 = localUserDetails.name && localUserDetails.email && localUserDetails.phone;

  if (!selectedMovie) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading movie details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(`/movie/${movieId}`)}
                className="text-gray-600 hover:text-gray-800"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{selectedMovie.title}</h1>
                <p className="text-gray-600">{getStepTitle()}</p>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="hidden md:flex items-center space-x-4">
              {[1, 2, 3, 4, 5].map((step) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      step === currentStep
                        ? 'bg-blue-600 text-white'
                        : step < currentStep
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {step < currentStep ? '✓' : step}
                  </div>
                  {step < 5 && (
                    <div
                      className={`w-8 h-1 mx-2 ${
                        step < currentStep ? 'bg-green-600' : 'bg-gray-300'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Step 1: Theater & Showtime Selection */}
        {currentStep === 1 && (
          <div className="space-y-8">
            {/* Theater Selection */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Select Theater</h3>
              <div className="space-y-4">
                {theaters.map((theater) => (
                  <div
                    key={theater.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      selectedTheater?.id === theater.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleTheaterSelect(theater)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-gray-800">{theater.name}</h4>
                        <p className="text-gray-600 text-sm">{theater.location}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          {theater.facilities.map((facility) => (
                            <span
                              key={facility}
                              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                            >
                              {facility}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Distance</div>
                        <div className="font-medium text-gray-800">2.5 km</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Date Selection */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Select Date</h3>
              <DatePicker
                selected={new Date(selectedDate)}
                onChange={handleDateSelect}
                minDate={new Date()}
                maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} // 30 days from now
                inline
                className="w-full"
              />
            </div>

            {/* Showtime Selection */}
            {selectedTheater && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Select Showtime</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {showtimes.map((showtime) => (
                    <button
                      key={showtime.id}
                      className={`p-4 border-2 rounded-lg transition-colors ${
                        selectedShowtime?.id === showtime.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleShowtimeSelect(showtime)}
                    >
                      <div className="text-center">
                        <div className="font-semibold text-gray-800">{showtime.time}</div>
                        <div className="text-sm text-gray-600">₹{showtime.price}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Seat Selection */}
        {currentStep === 2 && <SeatSelection />}

        {/* Step 3: User Details */}
        {currentStep === 3 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Contact Information</h3>
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={localUserDetails.name}
                  onChange={(e) => setLocalUserDetails({ ...localUserDetails, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={localUserDetails.email}
                  onChange={(e) => setLocalUserDetails({ ...localUserDetails, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={localUserDetails.phone}
                  onChange={(e) => setLocalUserDetails({ ...localUserDetails, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Booking Summary</h4>
                <div className="space-y-1 text-sm text-blue-700">
                  <p><strong>Movie:</strong> {selectedMovie.title}</p>
                  <p><strong>Theater:</strong> {selectedTheater.name}</p>
                  <p><strong>Date:</strong> {new Date(selectedDate).toLocaleDateString()}</p>
                  <p><strong>Time:</strong> {selectedShowtime.time}</p>
                  <p><strong>Seats:</strong> {selectedSeats.map(s => s.id).join(', ')}</p>
                  <p><strong>Total:</strong> ₹{totalPrice}</p>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Step 4: Payment */}
        {currentStep === 4 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Payment</h3>
            
            <div className="space-y-6">
              {/* Payment Methods */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Select Payment Method</h4>
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        paymentMethod === method.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="sr-only"
                      />
                      <span className="text-2xl mr-3">{method.icon}</span>
                      <div className="flex-1">
                        <span className="font-medium text-gray-800">{method.name}</span>
                        <p className="text-sm text-gray-600">{method.description}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">Processing: {method.processing_time}</span>
                          {method.fee > 0 && (
                            <span className="text-xs text-red-600">+{method.fee}% fee</span>
                          )}
                          {method.fee === 0 && (
                            <span className="text-xs text-green-600">No fee</span>
                          )}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-4">Order Summary</h4>
                {totalAmountBreakdown ? (
                  <div className="space-y-2 text-sm">
                    {Object.entries(totalAmountBreakdown.breakdown).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span>{key === 'tickets' ? `Tickets (${selectedSeats.length})` : key}</span>
                        <span>₹{value}</span>
                      </div>
                    ))}
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total Amount</span>
                      <span>₹{totalAmountBreakdown.totalAmount}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Tickets ({selectedSeats.length})</span>
                      <span>₹{totalPrice}</span>
                    </div>
                    <div className="text-gray-500 text-center py-2">
                      Select a payment method to see final amount
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Confirmation */}
        {currentStep === 5 && (
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed!</h3>
            <p className="text-gray-600 mb-6">Your tickets have been booked successfully.</p>
            
            <div className="bg-gray-50 p-6 rounded-lg mb-6">
              <h4 className="font-semibold text-gray-800 mb-4">Booking Details</h4>
              <div className="text-left space-y-2 text-sm">
                <p><strong>Booking ID:</strong> MB{Date.now()}</p>
                <p><strong>Movie:</strong> {selectedMovie.title}</p>
                <p><strong>Theater:</strong> {selectedTheater.name}</p>
                <p><strong>Date & Time:</strong> {new Date(selectedDate).toLocaleDateString()} at {selectedShowtime.time}</p>
                <p><strong>Seats:</strong> {selectedSeats.map(s => s.id).join(', ')}</p>
                <p><strong>Total Paid:</strong> ₹{paymentDetails.amount || Math.round(totalPrice * 1.2)}</p>
              </div>
            </div>

            <div className="flex space-x-4 justify-center">
              <button
                onClick={() => navigate('/booking-history')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Bookings
              </button>
              <button
                onClick={() => {
                  dispatch(resetBooking());
                  navigate('/');
                }}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Book Another Movie
              </button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {currentStep < 5 && (
          <div className="flex justify-between mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>

            {currentStep < 4 && (
              <button
                onClick={currentStep === 3 ? handleUserDetailsSubmit : handleNext}
                disabled={
                  (currentStep === 1 && !canProceedFromStep1) ||
                  (currentStep === 2 && !canProceedFromStep2) ||
                  (currentStep === 3 && !canProceedFromStep3)
                }
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            )}

            {currentStep === 4 && (
              <button
                onClick={handlePayment}
                disabled={!paymentMethod || processing}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {processing && (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {processing ? 'Processing...' : 'Pay Now'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingFlow;