import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import SlotGame from './components/Game/SlotGame';
import DiceGame from './components/Game/DiceGame';
import RouletteGame from './components/Game/RouletteGame';
import BlackjackGame from './components/Game/BlackjackGame';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function Home() {
  return (
    <div className="text-center text-white py-20">
      <h1 className="text-5xl font-bold mb-4">🎰 Welcome to LetItSpin!</h1>
      <p className="text-xl text-gray-400 mb-2">Choose a game from the navbar to start playing</p>
      <p className="text-gray-500 text-sm">💡 Try Slot, Dice, Roulette, or Blackjack</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-gray-900">
          <Navbar />
          <div className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/slot" element={<ProtectedRoute><SlotGame /></ProtectedRoute>} />
              <Route path="/dice" element={<ProtectedRoute><DiceGame /></ProtectedRoute>} />
              <Route path="/roulette" element={<ProtectedRoute><RouletteGame /></ProtectedRoute>} />
              <Route path="/blackjack" element={<ProtectedRoute><BlackjackGame /></ProtectedRoute>} />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;