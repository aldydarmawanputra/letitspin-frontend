import { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function BlackjackGame() {
  const [betAmount, setBetAmount] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [history, setHistory] = useState([]);
  const [config, setConfig] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { balance, fetchBalance } = useAuth();

  useEffect(() => {
    fetchConfig();
    fetchHistory();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await api.get('/games/BLACKJACK/config');
      setConfig(response.data.data);
    } catch (error) {
      console.error('Failed to fetch config:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await api.get('/games/history?game_code=BLACKJACK&limit=10');
      setHistory(response.data.data.sessions || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const startGame = async () => {
    if (loading) return;
    if (balance < betAmount) {
      alert('Insufficient balance!');
      return;
    }

    setLoading(true);
    setIsPlaying(true);
    setResult(null);
    setGameState(null);

    try {
      const response = await api.post('/games/BLACKJACK/play', {
        bet_amount: betAmount,
        options: { action: 'START' }
      });

      const data = response.data.data;
      setSessionId(data.session_id);
      setGameState(data.details);
      setResult(data);
      
    } catch (error) {
      console.error('Start game error:', error);
      alert(error.response?.data?.message || 'Failed to start game');
      setIsPlaying(false);
    } finally {
      setLoading(false);
    }
  };

  const hit = async () => {
    if (loading || !sessionId) return;

    setLoading(true);

    try {
      const response = await api.post('/games/BLACKJACK/play', {
        bet_amount: betAmount,
        options: {
          action: 'HIT',
          session_id: sessionId
        }
      });

      const data = response.data.data;
      setGameState(data.details);
      setResult(data);

      if (data.details.game_status !== 'PLAYING') {
        setIsPlaying(false);
        await fetchBalance();
        await fetchHistory();
      }

    } catch (error) {
      console.error('Hit error:', error);
      alert(error.response?.data?.message || 'Failed to hit');
    } finally {
      setLoading(false);
    }
  };

  const stand = async () => {
    if (loading || !sessionId) return;

    setLoading(true);

    try {
      const response = await api.post('/games/BLACKJACK/play', {
        bet_amount: betAmount,
        options: {
          action: 'STAND',
          session_id: sessionId
        }
      });

      const data = response.data.data;
      setGameState(data.details);
      setResult(data);
      setIsPlaying(false);
      await fetchBalance();
      await fetchHistory();

    } catch (error) {
      console.error('Stand error:', error);
      alert(error.response?.data?.message || 'Failed to stand');
    } finally {
      setLoading(false);
    }
  };

  const resetGame = () => {
    setSessionId(null);
    setGameState(null);
    setResult(null);
    setIsPlaying(false);
  };

  const getCardDisplay = (card) => {
    if (!card) return '?';
    return `${card.suit}${card.rank}`;
  };

  const getCardColor = (suit) => {
    if (!suit) return 'text-white';
    if (suit === '♥' || suit === '♦') return 'text-red-500';
    return 'text-white';
  };

  const getStatusMessage = (status) => {
    switch(status) {
      case 'PLAYER_WIN': return '🎉 You Win!';
      case 'DEALER_WIN': return '😢 Dealer Wins';
      case 'PUSH': return '🤝 Push!';
      default: return '';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PLAYER_WIN': return 'text-green-400';
      case 'DEALER_WIN': return 'text-red-400';
      case 'PUSH': return 'text-yellow-400';
      default: return 'text-white';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">🃏 Blackjack</h1>
        <p className="text-gray-400 text-center mb-6">Get as close to 21 as possible without going over</p>

        {config && (
          <div className="flex justify-center gap-4 text-sm text-gray-400 mb-4">
            <span>Min: {config.min_bet}</span>
            <span>Max: {config.max_bet}</span>
            <span>Blackjack Payout: 2.5x</span>
          </div>
        )}

        {!isPlaying && !result ? (
          // Start screen
          <div className="bg-gray-900 rounded-lg p-8 mb-6 text-center">
            <div className="text-6xl mb-4">🃏</div>
            <h2 className="text-2xl text-white font-bold mb-2">Ready to Play?</h2>
            <p className="text-gray-400 mb-6">Place your bet and start a new game</p>
            
            <div className="max-w-xs mx-auto">
              <label className="block text-gray-300 text-sm mb-1">Bet Amount</label>
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-400"
                min={config?.min_bet || 100}
                max={config?.max_bet || 100000}
                disabled={loading}
              />
            </div>
          </div>
        ) : (
          // Game screen
          <>
            {/* Dealer's Hand */}
            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-white font-semibold">Dealer's Hand</h3>
                <span className="text-gray-400">Value: {gameState?.dealer_value || 0}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {gameState?.dealer_cards?.map((card, idx) => (
                  <div key={idx} className={`bg-gray-700 rounded-lg px-3 py-2 min-w-[50px] text-center ${getCardColor(card.suit)}`}>
                    {getCardDisplay(card)}
                  </div>
                ))}
                {!gameState?.dealer_cards && <div className="text-gray-400">Waiting...</div>}
              </div>
            </div>

            {/* Player's Hand */}
            <div className="bg-gray-900 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-white font-semibold">Your Hand</h3>
                <span className="text-gray-400">Value: {gameState?.player_value || 0}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {gameState?.player_cards?.map((card, idx) => (
                  <div key={idx} className={`bg-gray-700 rounded-lg px-3 py-2 min-w-[50px] text-center ${getCardColor(card.suit)}`}>
                    {getCardDisplay(card)}
                  </div>
                ))}
                {!gameState?.player_cards && <div className="text-gray-400">Waiting...</div>}
              </div>
            </div>

            {/* Status / Result */}
            {gameState?.game_status && gameState.game_status !== 'PLAYING' && (
              <div className={`text-center p-4 rounded-lg mb-4 ${gameState.game_status === 'PLAYER_WIN' ? 'bg-green-600/20 border border-green-500' : gameState.game_status === 'DEALER_WIN' ? 'bg-red-600/20 border border-red-500' : 'bg-yellow-600/20 border border-yellow-500'}`}>
                <div className={`text-2xl font-bold ${getStatusColor(gameState.game_status)}`}>
                  {getStatusMessage(gameState.game_status)}
                </div>
                {result?.win_amount > 0 && (
                  <div className="text-yellow-400 text-xl">
                    +{result.win_amount.toLocaleString()}
                  </div>
                )}
                <div className="text-gray-400 text-sm mt-1">
                  Balance: {result?.balance?.toLocaleString() || balance.toLocaleString()}
                </div>
              </div>
            )}
          </>
        )}

        {/* Actions */}
        {isPlaying && gameState?.game_status === 'PLAYING' && (
          <div className="flex gap-4 justify-center">
            <button
              onClick={hit}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? '⏳' : 'HIT'}
            </button>
            <button
              onClick={stand}
              disabled={loading}
              className="px-6 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50"
            >
              {loading ? '⏳' : 'STAND'}
            </button>
          </div>
        )}

        {/* Start / New Game button */}
        {!isPlaying && !result && (
          <button
            onClick={startGame}
            disabled={loading}
            className={`
              w-full py-3 rounded-lg font-bold text-lg transition-all duration-300
              ${loading ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-yellow-400 text-gray-900 hover:bg-yellow-500 hover:scale-105 active:scale-95'}
            `}
          >
            {loading ? '⏳ Starting...' : '🃏 DEAL'}
          </button>
        )}

        {/* New Game after finish */}
        {result && gameState?.game_status !== 'PLAYING' && (
          <button
            onClick={resetGame}
            className="w-full py-3 rounded-lg font-bold text-lg bg-yellow-400 text-gray-900 hover:bg-yellow-500 transition"
          >
            🃏 New Game
          </button>
        )}

        {/* Balance */}
        <div className="mt-4 text-center text-gray-400 text-sm">
          Balance: <span className="text-green-400 font-semibold">{balance.toLocaleString()}</span>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="mt-6 bg-gray-800 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-2">📊 Recent Games</h3>
          <div className="max-h-40 overflow-y-auto">
            {history.map((h, idx) => (
              <div key={idx} className="flex justify-between text-sm border-b border-gray-700 py-1">
                <span className="text-gray-400">{new Date(h.created_at).toLocaleTimeString()}</span>
                <span className={h.win_amount > 0 ? 'text-green-400' : h.win_amount === 0 ? 'text-yellow-400' : 'text-red-400'}>
                  Bet: {h.bet_amount} → {h.win_amount > 0 ? `+${h.win_amount}` : h.result === 'PUSH' ? 'Push' : 'Lose'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}