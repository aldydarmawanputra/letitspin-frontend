import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, balance, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-800 text-white px-6 py-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-yellow-400 hover:text-yellow-300 transition">
          🎰 LetItSpin
        </Link>

        {user ? (
          <div className="flex items-center gap-6">
            <div className="flex gap-4">
              <Link to="/slot" className="hover:text-yellow-400 transition">Slot</Link>
              <Link to="/dice" className="hover:text-yellow-400 transition">Dice</Link>
              <Link to="/roulette" className="hover:text-yellow-400 transition">Roulette</Link>
              <Link to="/blackjack" className="hover:text-yellow-400 transition">Blackjack</Link>
              <Link to="/history" className="hover:text-yellow-400 transition">History</Link>
            </div>
            
            <div className="flex items-center gap-4 border-l border-gray-600 pl-4">
              <span className="text-green-400 font-semibold">💰 {balance.toLocaleString()}</span>
              <span className="text-sm text-gray-400 hidden sm:inline">{user.email}</span>
              <button
                onClick={handleLogout}
                className="bg-red-600 px-3 py-1 rounded hover:bg-red-700 text-sm transition"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-yellow-400 transition">Login</Link>
            <Link to="/register" className="bg-yellow-400 text-gray-900 px-4 py-1 rounded hover:bg-yellow-500 transition">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
}