import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import Showtimes from './pages/Showtimes';
import SeatBooking from './pages/SeatBooking';
import Checkout from './pages/Checkout';
import BookingConfirmation from './pages/BookingConfirmation';
import MyBookings from './pages/MyBookings';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/home" element={<Home />} />
      <Route path="/movie/:id" element={<MovieDetails />} />
      <Route path="/movie/:id/showtimes" element={<Showtimes />} />
      <Route path="/booking/:showId" element={<SeatBooking />} />
      <Route path="/checkout/:bookingId" element={<Checkout />} />
      <Route path="/confirmation/:bookingId" element={<BookingConfirmation />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      {/* Fallback route */}
      <Route path="*" element={<div>Page not found</div>} />
    </Routes>
  );
}

export default App;
