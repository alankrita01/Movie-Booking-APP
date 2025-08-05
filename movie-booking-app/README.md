# 🎬 MovieBook - Movie Booking App

A comprehensive movie booking application built with React, Redux, and modern web technologies. This app provides a complete movie ticket booking experience with real-time seat selection, payment integration, and user authentication.

## ✨ Features

### 🎭 Core Features
- **Movie Listings**: Browse popular movies with details from TMDB API
- **Movie Details**: Comprehensive movie information with cast, crew, and trailers
- **Dynamic Routing**: Navigate seamlessly between pages
- **Search & Filter**: Find movies by title, genre, language, and city
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

### 🎫 Booking Features
- **Multi-step Booking Flow**:
  1. Select theater and showtime
  2. Interactive seat selection
  3. User details form
  4. Payment processing
  5. Booking confirmation
- **Real-time Seat Availability**: Live updates of seat status
- **Interactive Seat Map**: Visual seat selection with accessibility support
- **Booking History**: View past and upcoming bookings

### 🔐 Authentication & Security
- **Firebase Authentication**: Secure login/signup
- **Protected Routes**: Authentication-required pages
- **User Profile Management**: Display name and avatar
- **Password Reset**: Email-based password recovery

### 💳 Payment Integration
- **Simulated Payment Gateway**: Razorpay-like payment processing
- **Multiple Payment Methods**: UPI, Cards, Net Banking, Wallets, EMI
- **Dynamic Fee Calculation**: Real-time total with taxes and fees
- **Payment Verification**: Secure payment confirmation

### ♿ Accessibility & Performance
- **Keyboard Navigation**: Full keyboard support for seat selection
- **ARIA Labels**: Screen reader compatibility
- **Lazy Loading**: Optimized image loading
- **React.memo**: Performance optimized components
- **Responsive UI**: Mobile-first design approach

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with Hooks
- **Redux Toolkit** - State management
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Vite** - Fast build tool and dev server

### External Services
- **TMDB API** - Movie data and images
- **Firebase** - Authentication and real-time database
- **Socket.IO** - Real-time communication (simulated)

### Additional Libraries
- **React DatePicker** - Date selection
- **React Lazy Load Image** - Image optimization
- **Axios** - HTTP client

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase account (optional, demo mode available)
- TMDB API key (free at themoviedb.org)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd movie-booking-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your API keys:
   ```env
   VITE_TMDB_API_KEY=your_tmdb_api_key
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   # ... other Firebase config
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

### Demo Mode
The app includes demo credentials and simulated services:
- **Demo Login**: `demo@moviebook.com` / `demo123456`
- **Payment**: All payment methods are simulated
- **Real-time Updates**: Simulated seat availability changes

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx       # Navigation bar
│   ├── SeatSelection.jsx # Interactive seat map
│   └── ProtectedRoute.jsx # Auth guard
├── pages/               # Page components
│   ├── Home.jsx         # Movie listings
│   ├── MovieDetails.jsx # Movie information
│   ├── BookingFlow.jsx  # Multi-step booking
│   ├── Login.jsx        # Authentication
│   ├── Register.jsx     # User registration
│   └── BookingHistory.jsx # User bookings
├── store/               # Redux store
│   ├── store.js         # Store configuration
│   └── slices/          # Redux slices
│       ├── movieSlice.js    # Movie data
│       ├── bookingSlice.js  # Booking state
│       └── authSlice.js     # Authentication
├── services/            # External services
│   └── paymentService.js # Payment processing
├── hooks/               # Custom React hooks
│   └── useRealtimeSeats.js # Real-time updates
├── config/              # Configuration
│   └── firebase.js      # Firebase setup
└── App.jsx              # Main app component
```

## 🎯 Usage Guide

### Booking a Movie
1. **Browse Movies**: View popular movies on the home page
2. **Movie Details**: Click on a movie to see detailed information
3. **Start Booking**: Click "Book Now" (requires login)
4. **Select Theater**: Choose your preferred theater and showtime
5. **Pick Seats**: Select seats on the interactive map
6. **Enter Details**: Provide contact information
7. **Make Payment**: Choose payment method and complete transaction
8. **Confirmation**: Receive booking confirmation with details

### Search and Filter
- **Search Bar**: Type movie titles in the navigation bar
- **Filters**: Use genre, language, and city filters
- **City Selection**: Change your city for local theaters

### Account Management
- **Register**: Create a new account with email and password
- **Login**: Sign in to access booking features
- **Profile**: View and manage your account
- **Booking History**: Check past and upcoming bookings

## 🔧 Configuration

### Firebase Setup (Optional)
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Authentication with Email/Password
3. Create a Realtime Database (optional for real-time features)
4. Copy configuration to `.env` file

### TMDB API Setup
1. Register at [themoviedb.org](https://www.themoviedb.org/)
2. Get your API key from account settings
3. Add to `.env` as `VITE_TMDB_API_KEY`

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

## 🧪 Testing

### Run Tests
```bash
npm run test
```

### Accessibility Testing
- Use browser dev tools accessibility audit
- Test keyboard navigation
- Verify screen reader compatibility

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **TMDB** for providing the movie database API
- **Firebase** for authentication and real-time features
- **Tailwind CSS** for the utility-first CSS framework
- **React Community** for the amazing ecosystem

## 🐛 Troubleshooting

### Common Issues

**TMDB API not working**
- Check your API key in `.env`
- Verify API key is valid at TMDB
- Ensure no rate limiting

**Firebase errors**
- Check Firebase configuration
- Verify project settings
- Enable required authentication methods

**Build errors**
- Clear node_modules and reinstall
- Check Node.js version compatibility
- Verify all environment variables

### Support
For issues and questions:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include error logs and environment details

## 🔮 Future Enhancements

- [ ] Push notifications for bookings
- [ ] QR code tickets
- [ ] Movie recommendations
- [ ] Social sharing features
- [ ] Multi-language support
- [ ] Theater location maps
- [ ] Food & beverage ordering
- [ ] Group booking features

---

**Happy Movie Booking! 🍿🎉**
