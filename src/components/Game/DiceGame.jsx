import { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function DiceGame() {
  const [betAmount, setBetAmount] = useState(1000);
  const [prediction, setPrediction] = useState('UNDER');
  const [betValue, setBetValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState([]);
  const [config, setConfig] = useState(null);
  const { balance, fetchBalance } = useAuth();

  useEffect(() => {
    fetchConfig();
    fetchHistory();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await api.get('/games/DICE/config');
      setConfig(response.data.data);
    } catch (error) {
      console.error('Failed to fetch config:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await api.get('/games/history?game_code=DICE&limit=10');
      setHistory(response.data.data.sessions || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const roll = async () => {
    if (rolling) return;
    if (balance < betAmount) {
      alert('Insufficient balance!');
      return;
    }

    const options = { prediction };
    if (prediction === 'EXACT' && betValue) {
      const val = parseInt(betValue);
      if (isNaN(val) || val < 1 || val > 100) {
        alert('Please enter a number between 1-100');
        return;
      }
      options.bet_value = val;
    }

    setRolling(true);
    setLoading(true);
    setResult(null);

    try {
      const response = await api.post('/games/DICE/play', {
        bet_amount: betAmount,
        options
      });

      setResult(response.data.data);
      await fetchBalance();
      await fetchHistory();

    } catch (error) {
      console.error('Roll error:', error);
      alert(error.response?.data?.message || 'Roll failed');
    } finally {
      setLoading(false);
      setRolling(false);
    }
  };

  const getRollColor = (num) => {
    if (!num) return 'bg-gray-700';
    if (num <= 49) return 'bg-blue-500';
    if (num >= 51) return 'bg-red-500';
    return 'bg-green-500';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">🎲 Dice Game</h1>
        <p className="text-gray-400 text-center mb-6">Roll 1-100, predict UNDER, OVER, or EXACT</p>

        {config && (
          <div className="flex justify-center gap-4 text-sm text-gray-400 mb-4">
            <span>Min: {config.min_bet}</span>
            <span>Max: {config.max_bet}</span>
            <span>RTP: {config.rtp}%</span>
          </div>
        )}

        {/* Result Display */}
        <div className="bg-gray-900 rounded-lg p-8 mb-6 text-center">
          <div className={`text-7xl font-bold text-white transition-all duration-500 ${rolling ? 'animate-spin-slot' : ''}`}>
            {result?.details?.roll_number || '?'}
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
              disabled={rolling}
            />
          </div>

          <div>
            <label className="block text-gray-300 text-sm mb-1">Prediction</label>
            <select
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
              disabled={rolling}
            >
              <option value="UNDER">UNDER (1-49) - 2x</option>
              <option value="OVER">OVER (51-99) - 2x</option>
              <option value="EXACT">EXACT (1-100) - 50x</option>
            </select>
          </div>

          {prediction === 'EXACT' && (
            <div className="col-span-2">
              <label className="block text-gray-300 text-sm mb-1">Bet Value (1-100)</label>
              <input
                type="number"
                value={betValue}
                onChange={(e) => setBetValue(e.target.value)}
                className="w-full px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
                min="1"
                max="100"
                placeholder="Enter your lucky number"
                disabled={rolling}
              />
            </div>
          )}
        </div>

        <button
          onClick={roll}
          disabled={rolling || loading}
          className={`
            w-full py-3 rounded-lg font-bold text-lg transition-all duration-300
            ${rolling || loading
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-yellow-400 text-gray-900 hover:bg-yellow-500 hover:scale-105 active:scale-95'
            }
          `}
        >
          {rolling ? '🎲 ROLLING...' : '🎲 ROLL'}
        </button>

        {/* Result Details */}
        {result && (
          <div className="mt-4 p-4 bg-gray-700 rounded-lg">
            <div className="text-white text-sm">
              <div className="flex justify-between">
                <span>Roll Number</span>
                <span className="font-bold">{result.details.roll_number}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Prediction</span>
                <span className="font-bold">{result.details.prediction}</span>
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
          <h3 className="text-white font-semibold mb-2">📊 Recent Rolls</h3>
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