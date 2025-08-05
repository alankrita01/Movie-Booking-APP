import React, { memo, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSeatSelection, updateSeatStatus } from '../store/slices/bookingSlice';

const SeatSelection = memo(() => {
  const dispatch = useDispatch();
  const { seatLayout, selectedSeats, totalPrice } = useSelector((state) => state.booking);
  const containerRef = useRef(null);

  // Focus management for accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.classList.contains('seat')) {
        const currentSeat = e.target;
        const seatId = currentSeat.dataset.seatId;
        
        switch (e.key) {
          case 'Enter':
          case ' ':
            e.preventDefault();
            if (!currentSeat.disabled) {
              dispatch(toggleSeatSelection(seatId));
            }
            break;
          case 'ArrowRight':
            e.preventDefault();
            focusNextSeat(currentSeat, 'next');
            break;
          case 'ArrowLeft':
            e.preventDefault();
            focusNextSeat(currentSeat, 'prev');
            break;
          case 'ArrowDown':
            e.preventDefault();
            focusNextSeat(currentSeat, 'down');
            break;
          case 'ArrowUp':
            e.preventDefault();
            focusNextSeat(currentSeat, 'up');
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  const focusNextSeat = (currentSeat, direction) => {
    const allSeats = Array.from(containerRef.current.querySelectorAll('.seat'));
    const currentIndex = allSeats.indexOf(currentSeat);
    let nextIndex;

    switch (direction) {
      case 'next':
        nextIndex = (currentIndex + 1) % allSeats.length;
        break;
      case 'prev':
        nextIndex = (currentIndex - 1 + allSeats.length) % allSeats.length;
        break;
      case 'down':
        // Find seat in next row at same position
        const seatsPerRow = 12;
        const currentRow = Math.floor(currentIndex / seatsPerRow);
        const currentCol = currentIndex % seatsPerRow;
        const nextRow = (currentRow + 1) % seatLayout.length;
        nextIndex = nextRow * seatsPerRow + currentCol;
        break;
      case 'up':
        // Find seat in previous row at same position
        const seatsPerRowUp = 12;
        const currentRowUp = Math.floor(currentIndex / seatsPerRowUp);
        const currentColUp = currentIndex % seatsPerRowUp;
        const prevRow = (currentRowUp - 1 + seatLayout.length) % seatLayout.length;
        nextIndex = prevRow * seatsPerRowUp + currentColUp;
        break;
      default:
        return;
    }

    if (allSeats[nextIndex]) {
      allSeats[nextIndex].focus();
    }
  };

  const handleSeatClick = (seatId, seatStatus) => {
    if (seatStatus === 'available') {
      dispatch(toggleSeatSelection(seatId));
    }
  };

  const getSeatClassName = (seat) => {
    const baseClasses = 'seat w-8 h-8 m-1 rounded border-2 cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500';
    const isSelected = selectedSeats.some(s => s.id === seat.id);
    
    if (isSelected) {
      return `${baseClasses} selected bg-blue-500 border-blue-600 text-white`;
    }
    
    switch (seat.status) {
      case 'available':
        return `${baseClasses} available bg-green-100 border-green-300 hover:bg-green-200`;
      case 'occupied':
        return `${baseClasses} occupied bg-red-500 border-red-600 cursor-not-allowed`;
      case 'reserved':
        return `${baseClasses} reserved bg-yellow-500 border-yellow-600 cursor-not-allowed`;
      default:
        return baseClasses;
    }
  };

  const getSeatAriaLabel = (seat) => {
    const isSelected = selectedSeats.some(s => s.id === seat.id);
    const statusText = isSelected ? 'selected' : seat.status;
    return `Seat ${seat.id}, ${seat.type} class, ₹${seat.price}, ${statusText}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">Select Your Seats</h3>
        
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
          <div className="flex items-center">
            <div className="seat available w-6 h-6 mr-2"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center">
            <div className="seat selected w-6 h-6 mr-2"></div>
            <span>Selected</span>
          </div>
          <div className="flex items-center">
            <div className="seat occupied w-6 h-6 mr-2"></div>
            <span>Occupied</span>
          </div>
          <div className="flex items-center">
            <div className="seat reserved w-6 h-6 mr-2"></div>
            <span>Reserved</span>
          </div>
        </div>

        {/* Price Legend */}
        <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
          <div className="flex items-center px-3 py-1 bg-yellow-100 rounded">
            <span className="font-medium text-yellow-800">Premium (A-C): ₹350</span>
          </div>
          <div className="flex items-center px-3 py-1 bg-blue-100 rounded">
            <span className="font-medium text-blue-800">Gold (D-G): ₹300</span>
          </div>
          <div className="flex items-center px-3 py-1 bg-gray-100 rounded">
            <span className="font-medium text-gray-800">Silver (H-J): ₹250</span>
          </div>
        </div>
      </div>

      {/* Screen */}
      <div className="mb-8">
        <div className="w-full max-w-4xl mx-auto">
          <div className="h-2 bg-gradient-to-r from-transparent via-gray-400 to-transparent rounded-full mb-2"></div>
          <p className="text-center text-gray-600 text-sm">SCREEN</p>
        </div>
      </div>

      {/* Seat Layout */}
      <div ref={containerRef} className="overflow-x-auto">
        <div className="min-w-max mx-auto">
          {seatLayout.map((row, rowIndex) => (
            <div key={rowIndex} className="flex items-center justify-center mb-2">
              {/* Row Label */}
              <div className="w-8 h-8 flex items-center justify-center text-gray-600 font-semibold mr-4">
                {row[0]?.row}
              </div>

              {/* Seats */}
              <div className="flex">
                {row.map((seat, seatIndex) => (
                  <React.Fragment key={seat.id}>
                    <button
                      className={getSeatClassName(seat)}
                      onClick={() => handleSeatClick(seat.id, seat.status)}
                      disabled={seat.status === 'occupied' || seat.status === 'reserved'}
                      data-seat-id={seat.id}
                      tabIndex={seat.status === 'available' ? 0 : -1}
                      aria-label={getSeatAriaLabel(seat)}
                      role="button"
                      aria-pressed={selectedSeats.some(s => s.id === seat.id)}
                    >
                      <span className="text-xs font-bold">
                        {seat.number}
                      </span>
                    </button>
                    
                    {/* Aisle gap after 6th seat */}
                    {seatIndex === 5 && <div className="w-4"></div>}
                  </React.Fragment>
                ))}
              </div>

              {/* Row Label (right side) */}
              <div className="w-8 h-8 flex items-center justify-center text-gray-600 font-semibold ml-4">
                {row[0]?.row}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selection Summary */}
      {selectedSeats.length > 0 && (
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-3">
            Selected Seats ({selectedSeats.length})
          </h4>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedSeats.map((seat) => (
              <span
                key={seat.id}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
              >
                {seat.id} (₹{seat.price})
              </span>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-800">
              Total: ₹{totalPrice}
            </span>
            
            <div className="text-sm text-gray-600">
              Max 10 seats per booking
            </div>
          </div>
        </div>
      )}

      {/* Accessibility Instructions */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="font-medium text-gray-800 mb-2">Keyboard Navigation:</h5>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Use arrow keys to navigate between seats</p>
          <p>• Press Enter or Space to select/deselect a seat</p>
          <p>• Tab to navigate to other elements</p>
        </div>
      </div>
    </div>
  );
});

SeatSelection.displayName = 'SeatSelection';

export default SeatSelection;