import { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const COLORS = {
  RED: '🔴',
  BLACK: '⚫',
  GREEN: '🟢'
};

const ROULETTE_NUMBERS = [
  { number: 0, color: 'GREEN' },
  { number: 32, color: 'RED' }, { number: 15, color: 'BLACK' },
  { number: 19, color: 'RED' }, { number: 4, color: 'BLACK' },
  { number: 21, color: 'RED' }, { number: 2, color: 'BLACK' },
  { number: 25, color: 'RED' }, { number: 17, color: 'BLACK' },
  { number: 34, color: 'RED' }, { number: 6, color: 'BLACK' },
  { number: 27, color: 'RED' }, { number: 13, color: 'BLACK' },
  { number: 36, color: 'RED' }, { number: 11, color: 'BLACK' },
  { number: 30, color: 'RED' }, { number: 8, color: 'BLACK' },
  { number: 23, color: 'RED' }, { number: 10, color: 'BLACK' },
  { number: 5, color: 'RED' }, { number: 24, color: 'BLACK' },
  { number: 16, color: 'RED' }, { number: 33, color: 'BLACK' },
  { number: 1, color: 'RED' }, { number: 20, color: 'BLACK' },
  { number: 14, color: 'RED' }, { number: 31, color: 'BLACK' },
  { number: 9, color: 'RED' }, { number: 22, color: 'BLACK' },
  { number: 18, color: 'RED' }, { number: 29, color: 'BLACK' },
  { number: 7, color: 'RED' }, { number: 28, color: 'BLACK' },
  { number: 12, color: 'RED' }, { number: 35, color: 'BLACK' },
  { number: 3, color: 'RED' }, { number: 26, color: 'BLACK' }
];

export default function RouletteGame() {
  const [betAmount, setBetAmount] = useState(1000);
  const [betType, setBetType] = useState('RED');
  const [betValue, setBetValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState([]);
  const [config, setConfig] = useState(null);
  const { balance, fetchBalance } = useAuth();

  useEffect(() => {
    fetchConfig();
    fetchHistory();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await api.get('/games/ROULETTE/config');
      setConfig(response.data.data);
    } catch (error) {
      console.error('Failed to fetch config:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await api.get('/games/history?game_code=ROULETTE&limit=10');
      setHistory(response.data.data.sessions || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const spin = async () => {
    if (spinning) return;
    if (balance < betAmount) {
      alert('Insufficient balance!');
      return;
    }

    const options = { bet_type: betType };
    if (betType === 'NUMBER' && betValue) {
      const val = parseInt(betValue);
      if (isNaN(val) || val < 0 || val > 36) {
        alert('Please enter a number between 0-36');
        return;
      }
      options.bet_value = val;
    }

    setSpinning(true);
    setLoading(true);
    setResult(null);

    try {
      const response = await api.post('/games/ROULETTE/play', {
        bet_amount: betAmount,
        options
      });

      setResult(response.data.data);
      await fetchBalance();
      await fetchHistory();

    } catch (error) {
      console.error('Spin error:', error);
      alert(error.response?.data?.message || 'Spin failed');
    } finally {
      setLoading(false);
      setSpinning(false);
    }
  };

  const getColorClass = (color) => {
    if (!color) return 'bg-gray-700';
    if (color === 'RED') return 'bg-red-600';
    if (color === 'BLACK') return 'bg-gray-800';
    return 'bg-green-600';
  };

  const getColorEmoji = (color) => {
    if (!color) return '';
    if (color === 'RED') return '🔴';
    if (color === 'BLACK') return '⚫';
    return '🟢';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">🎡 Roulette</h1>
        <p className="text-gray-400 text-center mb-6">European Roulette - Bet on RED, BLACK, GREEN, ODD, EVEN, or NUMBER</p>

        {config && (
          <div className="flex justify-center gap-4 text-sm text-gray-400 mb-4">
            <span>Min: {config.min_bet}</span>
            <span>Max: {config.max_bet}</span>
            <span>RTP: {config.rtp}%</span>
          </div>
        )}

        {/* Result Display */}
        <div className="bg-gray-900 rounded-lg p-8 mb-6 text-center">
          <div className="flex justify-center items-center gap-4">
            <div className={`
              text-6xl font-bold text-white w-24 h-24 rounded-full flex items-center justify-center
              ${result ? getColorClass(result.details?.color) : 'bg-gray-700'}
              transition-all duration-500 ${spinning ? 'animate-spin-slot' : ''}
            `}>
              {result?.details?.number ?? '?'}
            </div>
            {result && (
              <div className="text-3xl">
                {getColorEmoji(result.details?.color)}
              </div>
            )}
          </div>
          {result && (
            <div className={`mt-2 text-lg font-semibold ${result.is_win ? 'text-green-400' : 'text-red-400'}`}>
              {result.is_win ? `🎉 WIN +${result.win_amount.toLocaleString()}` : '😢 LOSE'}
            </div>
          )}
          <div className="text-gray-400 text-sm mt-1">
            Balance: {balance.toLocaleString()}
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-gray-300 text-sm mb-1">Bet Amount</label>
            <input
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
              min={config?.min_bet || 100}
              max={config?.max_bet || 100000}
              disabled={spinning}
            />
          </div>

          <div>
            <label className="block text-gray-300 text-sm mb-1">Bet Type</label>
            <select
              value={betType}
              onChange={(e) => setBetType(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
              disabled={spinning}
            >
              <option value="RED">RED 🔴 - 2x</option>
              <option value="BLACK">BLACK ⚫ - 2x</option>
              <option value="GREEN">GREEN 🟢 - 35x</option>
              <option value="ODD">ODD - 2x</option>
              <option value="EVEN">EVEN - 2x</option>
              <option value="NUMBER">NUMBER (0-36) - 35x</option>
            </select>
          </div>

          {betType === 'NUMBER' && (
            <div className="col-span-2">
              <label className="block text-gray-300 text-sm mb-1">Bet Value (0-36)</label>
              <input
                type="number"
                value={betValue}
                onChange={(e) => setBetValue(e.target.value)}
                className="w-full px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
                min="0"
                max="36"
                placeholder="Enter your lucky number"
                disabled={spinning}
              />
            </div>
          )}
        </div>

        <button
          onClick={spin}
          disabled={spinning || loading}
          className={`
            w-full py-3 rounded-lg font-bold text-lg transition-all duration-300
            ${spinning || loading
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-yellow-400 text-gray-900 hover:bg-yellow-500 hover:scale-105 active:scale-95'
            }
          `}
        >
          {spinning ? '🎡 SPINNING...' : '🎡 SPIN'}
        </button>

        {/* Result Details */}
        {result && (
          <div className="mt-4 p-4 bg-gray-700 rounded-lg">
            <div className="text-white text-sm">
              <div className="flex justify-between">
                <span>Number</span>
                <span className="font-bold">{result.details.number}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Color</span>
                <span className="font-bold">{result.details.color}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Bet Type</span>
                <span className="font-bold">{result.details.bet_type}</span>
              </div>
              {result.details.bet_value && (
                <div className="flex justify-between mt-1">
                  <span>Bet Value</span>
                  <span className="font-bold">{result.details.bet_value}</span>
                </div>
              )}
              <div className="flex justify-between mt-1">
                <span>Multiplier</span>
                <span className="font-bold">{result.details.multiplier}×</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="mt-6 bg-gray-800 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-2">📊 Recent Spins</h3>
          <div className="max-h-40 overflow-y-auto">
            {history.map((h, idx) => (
              <div key={idx} className="flex justify-between text-sm border-b border-gray-700 py-1">
                <span className="text-gray-400">{new Date(h.created_at).toLocaleTimeString()}</span>
                <span className={h.win_amount > 0 ? 'text-green-400' : 'text-red-400'}>
                  Bet: {h.bet_amount} → {h.win_amount > 0 ? `+${h.win_amount}` : 'Lose'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}