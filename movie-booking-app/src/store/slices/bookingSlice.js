import { createSlice } from '@reduxjs/toolkit';

// Mock theaters and showtimes data
const mockTheaters = [
  {
    id: 1,
    name: 'PVR Cinemas - Phoenix Mall',
    location: 'Lower Parel, Mumbai',
    facilities: ['IMAX', '4DX', 'Dolby Atmos'],
  },
  {
    id: 2,
    name: 'INOX Leisure Ltd - R City Mall',
    location: 'Ghatkopar West, Mumbai',
    facilities: ['IMAX', 'Gold Class'],
  },
  {
    id: 3,
    name: 'Cinepolis - Fun Republic Mall',
    location: 'Andheri West, Mumbai',
    facilities: ['4DX', 'VIP'],
  },
];

const mockShowtimes = [
  { id: 1, time: '10:00 AM', price: 150, available: true },
  { id: 2, time: '1:00 PM', price: 200, available: true },
  { id: 3, time: '4:00 PM', price: 250, available: true },
  { id: 4, time: '7:00 PM', price: 300, available: true },
  { id: 5, time: '10:00 PM', price: 250, available: true },
];

// Generate seat layout
const generateSeatLayout = () => {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const seatsPerRow = 12;
  const layout = [];

  rows.forEach((row, rowIndex) => {
    const rowSeats = [];
    for (let i = 1; i <= seatsPerRow; i++) {
      const seatId = `${row}${i}`;
      // Randomly set some seats as occupied for demo
      const isOccupied = Math.random() < 0.15; // 15% chance of being occupied
      rowSeats.push({
        id: seatId,
        row: row,
        number: i,
        status: isOccupied ? 'occupied' : 'available',
        price: rowIndex < 3 ? 350 : rowIndex < 7 ? 300 : 250, // Premium, Gold, Silver pricing
        type: rowIndex < 3 ? 'premium' : rowIndex < 7 ? 'gold' : 'silver',
      });
    }
    layout.push(rowSeats);
  });

  return layout;
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    currentStep: 1, // 1: showtime, 2: seats, 3: details, 4: payment, 5: confirmation
    selectedMovie: null,
    selectedTheater: null,
    selectedDate: new Date().toISOString().split('T')[0],
    selectedShowtime: null,
    selectedSeats: [],
    seatLayout: generateSeatLayout(),
    userDetails: {
      name: '',
      email: '',
      phone: '',
    },
    paymentDetails: {
      method: '',
      status: 'pending',
    },
    bookingHistory: [],
    totalPrice: 0,
    theaters: mockTheaters,
    showtimes: mockShowtimes,
    error: null,
    loading: false,
  },
  reducers: {
    setCurrentStep: (state, action) => {
      state.currentStep = action.payload;
    },
    setSelectedMovie: (state, action) => {
      state.selectedMovie = action.payload;
    },
    setSelectedTheater: (state, action) => {
      state.selectedTheater = action.payload;
    },
    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
      // Reset showtime when date changes
      state.selectedShowtime = null;
    },
    setSelectedShowtime: (state, action) => {
      state.selectedShowtime = action.payload;
    },
    toggleSeatSelection: (state, action) => {
      const seatId = action.payload;
      const seatIndex = state.selectedSeats.findIndex(seat => seat.id === seatId);
      
      if (seatIndex >= 0) {
        // Remove seat if already selected
        state.selectedSeats.splice(seatIndex, 1);
      } else {
        // Add seat if not selected and available
        const seat = state.seatLayout
          .flat()
          .find(s => s.id === seatId && s.status === 'available');
        
        if (seat && state.selectedSeats.length < 10) { // Max 10 seats
          state.selectedSeats.push(seat);
        }
      }
      
      // Update total price
      state.totalPrice = state.selectedSeats.reduce((total, seat) => total + seat.price, 0);
    },
    updateSeatStatus: (state, action) => {
      const { seatId, status } = action.payload;
      state.seatLayout.forEach(row => {
        const seat = row.find(s => s.id === seatId);
        if (seat) {
          seat.status = status;
        }
      });
    },
    setUserDetails: (state, action) => {
      state.userDetails = { ...state.userDetails, ...action.payload };
    },
    setPaymentDetails: (state, action) => {
      state.paymentDetails = { ...state.paymentDetails, ...action.payload };
    },
    completeBooking: (state, action) => {
      const booking = {
        id: Date.now(),
        movie: state.selectedMovie,
        theater: state.selectedTheater,
        date: state.selectedDate,
        showtime: state.selectedShowtime,
        seats: state.selectedSeats,
        userDetails: state.userDetails,
        totalPrice: state.totalPrice,
        bookingDate: new Date().toISOString(),
        status: 'confirmed',
      };
      
      state.bookingHistory.push(booking);
      
      // Mark selected seats as occupied
      state.selectedSeats.forEach(selectedSeat => {
        state.seatLayout.forEach(row => {
          const seat = row.find(s => s.id === selectedSeat.id);
          if (seat) {
            seat.status = 'occupied';
          }
        });
      });
      
      state.currentStep = 5;
    },
    resetBooking: (state) => {
      state.currentStep = 1;
      state.selectedMovie = null;
      state.selectedTheater = null;
      state.selectedDate = new Date().toISOString().split('T')[0];
      state.selectedShowtime = null;
      state.selectedSeats = [];
      state.userDetails = { name: '', email: '', phone: '' };
      state.paymentDetails = { method: '', status: 'pending' };
      state.totalPrice = 0;
      state.seatLayout = generateSeatLayout();
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setCurrentStep,
  setSelectedMovie,
  setSelectedTheater,
  setSelectedDate,
  setSelectedShowtime,
  toggleSeatSelection,
  updateSeatStatus,
  setUserDetails,
  setPaymentDetails,
  completeBooking,
  resetBooking,
  setError,
  clearError,
} = bookingSlice.actions;

export default bookingSlice.reducer;