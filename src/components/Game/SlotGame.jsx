import { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const SYMBOLS = {
  CHERRY: '🍒',
  LEMON: '🍋',
  ORANGE: '🍊',
  PLUM: ' plum',
  BELL: '🔔',
  BAR: 'BAR',
  SEVEN: '7️⃣'
};

export default function SlotGame() {
  const [betAmount, setBetAmount] = useState(100);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [reels, setReels] = useState([
    ['🍒', '🍋', '🍊'],
    ['🍊', '🍒', '🍋'],
    ['🍋', '🍊', '🍒']
  ]);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState([]);
  const [config, setConfig] = useState(null);
  const [bouncing, setBouncing] = useState(false);
  const { balance, fetchBalance } = useAuth();

  useEffect(() => {
    fetchConfig();
    fetchHistory();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await api.get('/games/SLOT_CLASSIC/config');
      setConfig(response.data.data);
    } catch (error) {
      console.error('Failed to fetch config:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await api.get('/games/history?game_code=SLOT_CLASSIC&limit=10');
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

    setSpinning(true);
    setLoading(true);
    setResult(null);
    setBouncing(false);

    // Animasi spinning
    let spinCount = 0;
    const maxSpins = 15;
    
    const interval = setInterval(() => {
      const newReels = reels.map(reel => 
        reel.map(() => {
          const symbols = Object.values(SYMBOLS);
          return symbols[Math.floor(Math.random() * symbols.length)];
        })
      );
      setReels(newReels);
      spinCount++;
      
      if (spinCount >= maxSpins) {
        clearInterval(interval);
      }
    }, 80);

    try {
      const response = await api.post('/games/SLOT_CLASSIC/play', {
        bet_amount: betAmount
      });

      const data = response.data.data;
      const details = data.details;
      
      // Set hasil reel dari response
      setReels(details.reels.map(row => 
        row.map(symbol => SYMBOLS[symbol] || symbol)
      ));
      
      setResult(data);
      
      if (data.is_win) {
        setBouncing(true);
        setTimeout(() => setBouncing(false), 1500);
      }

      await fetchBalance();
      await fetchHistory();

    } catch (error) {
      console.error('Spin error:', error);
      alert(error.response?.data?.message || 'Spin failed');
    } finally {
      setLoading(false);
      setSpinning(false);
      clearInterval(interval);
    }
  };

  const renderPaylines = () => {
    if (!result?.details?.paylines_hit) return null;
    if (result.details.paylines_hit.length === 0) return null;

    return (
      <div className="mt-4">
        <h3 className="text-white font-semibold mb-2">🎯 Paylines Hit:</h3>
        {result.details.paylines_hit.map((hit, idx) => (
          <div key={idx} className="text-yellow-400 text-sm">
            Line {hit.payline_id}: {SYMBOLS[hit.symbol]} × {hit.count} = +{hit.win_amount.toLocaleString()}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">🎰 Slot Classic</h1>
        <p className="text-gray-400 text-center mb-6">3x3 Classic Slot with 5 Paylines</p>

        {config && (
          <div className="flex justify-center gap-4 text-sm text-gray-400 mb-4">
            <span>Min: {config.min_bet}</span>
            <span>Max: {config.max_bet}</span>
            <span>RTP: {config.rtp}%</span>
          </div>
        )}

        {/* Reels */}
        <div className="bg-gray-900 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto">
            {reels.map((row, rowIndex) => (
              row.map((symbol, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`
                    bg-gray-700 rounded-lg p-4 text-4xl text-center aspect-square 
                    flex items-center justify-center transition-all duration-200
                    ${spinning ? 'animate-spin-slot' : ''}
                    ${result?.is_win && rowIndex === 1 ? 'border-4 border-yellow-400 shadow-lg shadow-yellow-400/50' : ''}
                    ${bouncing && result?.is_win ? 'animate-bounce-win' : ''}
                    ${result?.is_win ? 'hover:scale-105' : ''}
                  `}
                >
                  {symbol}
                </div>
              ))
            ))}
          </div>
        </div>

        {result && (
          <div className={`
            text-center mb-4 p-4 rounded-lg transition-all duration-500
            ${result.is_win ? 'bg-green-600/20 border border-green-500 animate-pulse-glow' : 'bg-red-600/20 border border-red-500'}
          `}>
            <div className="text-2xl font-bold text-white">
              {result.is_win ? '🎉 WIN!' : '😢 LOSE'}
            </div>
            {result.is_win && (
              <div className="text-yellow-400 text-xl animate-bounce">
                +{result.win_amount.toLocaleString()}
              </div>
            )}
            <div className="text-gray-400 text-sm mt-1">
              Balance: {result.balance.toLocaleString()}
            </div>
          </div>
        )}

        {renderPaylines()}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex-1">
            <label className="block text-gray-300 text-sm mb-1">Bet Amount</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(parseInt(e.target.value) || 0)}
                className="flex-1 px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
                min={config?.min_bet || 100}
                max={config?.max_bet || 100000}
                disabled={spinning}
              />
              <button
                onClick={() => setBetAmount(Math.min(betAmount + 100, config?.max_bet || 100000))}
                className="px-3 py-2 bg-gray-700 rounded hover:bg-gray-600 text-white transition"
                disabled={spinning}
              >
                +
              </button>
              <button
                onClick={() => setBetAmount(Math.max(betAmount - 100, config?.min_bet || 100))}
                className="px-3 py-2 bg-gray-700 rounded hover:bg-gray-600 text-white transition"
                disabled={spinning}
              >
                -
              </button>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setBetAmount(config?.min_bet || 100)}
                className="px-2 py-1 bg-gray-700 text-white rounded text-xs hover:bg-gray-600 transition"
                disabled={spinning}
              >
                Min
              </button>
              <button
                onClick={() => setBetAmount(Math.floor((config?.min_bet + config?.max_bet) / 2 || 5000))}
                className="px-2 py-1 bg-gray-700 text-white rounded text-xs hover:bg-gray-600 transition"
                disabled={spinning}
              >
                Mid
              </button>
              <button
                onClick={() => setBetAmount(config?.max_bet || 100000)}
                className="px-2 py-1 bg-gray-700 text-white rounded text-xs hover:bg-gray-600 transition"
                disabled={spinning}
              >
                Max
              </button>
            </div>
          </div>

          <button
            onClick={spin}
            disabled={spinning || loading}
            className={`
              px-8 py-3 rounded-lg font-bold text-lg transition-all duration-300
              ${spinning || loading
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-yellow-400 text-gray-900 hover:bg-yellow-500 hover:scale-105 active:scale-95'
              }
            `}
          >
            {spinning ? '🎰 SPINNING...' : '🎰 SPIN'}
          </button>
        </div>

        <div className="mt-4 text-center text-gray-400 text-sm">
          Balance: <span className="text-green-400 font-semibold">{balance.toLocaleString()}</span>
        </div>
      </div>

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