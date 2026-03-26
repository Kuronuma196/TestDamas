import type { Player } from '@/types/game'
import { useNavigate } from 'react-router-dom'

interface GameOverProps {
  winner: Player
  onRestart: () => void
}

function GameOver({ winner, onRestart }: GameOverProps) {
  const navigate = useNavigate()
  const isPlayerWinner = winner === 'player'

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl p-8 md:p-12 max-w-md w-full text-center border-4 border-slate-700 shadow-2xl">
        {/* Ícone */}
        <div className="text-8xl mb-6 animate-bounce">
          {isPlayerWinner ? '🏆' : '💀'}
        </div>

        {/* Título */}
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          {isPlayerWinner ? (
            <span className="text-green-400">Vitória!</span>
          ) : (
            <span className="text-red-400">Derrota</span>
          )}
        </h2>

        {/* Mensagem */}
        <p className="text-xl text-slate-300 mb-8">
          {isPlayerWinner
            ? 'Parabéns! Você derrotou o computador!'
            : 'O computador venceu desta vez. Tente novamente!'}
        </p>

        {/* Botões */}
        <div className="space-y-4">
          <button
            onClick={onRestart}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold py-4 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 shadow-lg hover:shadow-green-500/50 hover:scale-105"
          >
            🔄 Jogar Novamente
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-slate-700 text-white text-xl font-bold py-4 rounded-xl hover:bg-slate-600 transition-all duration-300"
          >
            🏠 Menu Principal
          </button>
        </div>
      </div>
    </div>
  )
}

export default GameOver
