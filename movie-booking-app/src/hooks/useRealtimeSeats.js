import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { updateSeatStatus } from '../store/slices/bookingSlice';

// Simulate Socket.IO for real-time seat updates
const useRealtimeSeats = (movieId, theaterId, showtime) => {
  const dispatch = useDispatch();
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!movieId || !theaterId || !showtime) return;

    // Simulate real-time seat updates
    const simulateRealtimeUpdates = () => {
      // Randomly update seat availability every 10-30 seconds
      const updateInterval = Math.random() * 20000 + 10000; // 10-30 seconds
      
      intervalRef.current = setTimeout(() => {
        // Generate random seat updates
        const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        const randomRow = rows[Math.floor(Math.random() * rows.length)];
        const randomSeat = Math.floor(Math.random() * 12) + 1;
        const seatId = `${randomRow}${randomSeat}`;
        
        // 70% chance to make seat occupied, 30% chance to make it available
        const newStatus = Math.random() < 0.7 ? 'occupied' : 'available';
        
        dispatch(updateSeatStatus({ seatId, status: newStatus }));
        
        // Continue simulation
        simulateRealtimeUpdates();
      }, updateInterval);
    };

    // Start simulation
    simulateRealtimeUpdates();

    // Cleanup function
    return () => {
      if (intervalRef.current) {
        clearTimeout(intervalRef.current);
      }
    };
  }, [movieId, theaterId, showtime, dispatch]);

  return null; // This hook doesn't return anything, it just manages side effects
};

// Alternative implementation using actual Socket.IO (commented out for demo)
/*
import io from 'socket.io-client';

const useRealtimeSeats = (movieId, theaterId, showtime) => {
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!movieId || !theaterId || !showtime) return;

    // Connect to Socket.IO server
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL || 'ws://localhost:3001', {
      transports: ['websocket']
    });

    const socket = socketRef.current;

    // Join the specific screening room
    socket.emit('join-screening', {
      movieId,
      theaterId,
      showtime: showtime.id
    });

    // Listen for seat updates
    socket.on('seat-updated', (data) => {
      dispatch(updateSeatStatus(data));
    });

    // Listen for bulk seat updates
    socket.on('seats-updated', (seats) => {
      seats.forEach(seatUpdate => {
        dispatch(updateSeatStatus(seatUpdate));
      });
    });

    // Handle connection events
    socket.on('connect', () => {
      console.log('Connected to real-time seat updates');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from real-time seat updates');
    });

    // Cleanup function
    return () => {
      socket.emit('leave-screening', {
        movieId,
        theaterId,
        showtime: showtime.id
      });
      socket.disconnect();
    };
  }, [movieId, theaterId, showtime, dispatch]);

  // Function to emit seat selection to other users
  const notifySeatSelection = (seatId, status, userId) => {
    if (socketRef.current) {
      socketRef.current.emit('seat-selected', {
        seatId,
        status,
        userId,
        movieId,
        theaterId,
        showtime: showtime.id
      });
    }
  };

  return { notifySeatSelection };
};
*/

export default useRealtimeSeats;