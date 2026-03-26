import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Difficulty } from '@/types/game'

function Home() {
  const navigate = useNavigate()
  const [pieceCount, setPieceCount] = useState<number>(8)
  const [difficulty, setDifficulty] = useState<Difficulty>('normal')

  const startGame = () => {
    navigate('/jogo', { state: { pieceCount, difficulty } })
  }

  const pieceOptions = [
    { value: 1, label: '1 Peça', desc: 'Rápido' },
    { value: 3, label: '3 Peças', desc: 'Curto' },
    { value: 5, label: '5 Peças', desc: 'Médio' },
    { value: 8, label: '8 Peças', desc: 'Completo' }
  ]

  const difficultyOptions = [
    { value: 'easy' as Difficulty, label: 'Fácil', desc: 'Para iniciantes', color: 'bg-green-500' },
    { value: 'normal' as Difficulty, label: 'Normal', desc: 'Equilibrado', color: 'bg-yellow-500' },
    { value: 'hard' as Difficulty, label: 'Difícil', desc: 'Desafiador', color: 'bg-orange-500' },
    { value: 'hardcore' as Difficulty, label: 'Hardcore', desc: 'Extremo', color: 'bg-red-500' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Título */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 tracking-tight">
            Damas em JS
          </h1>
          <p className="text-xl text-slate-300">
            Desafie o computador em uma partida épica!
          </p>
        </div>

        {/* Seleção de Peças */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 mb-6 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">🎯</span>
            Número de Peças
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {pieceOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPieceCount(option.value)}
                className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                  pieceCount === option.value
                    ? 'border-green-500 bg-green-500/20 scale-105'
                    : 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                }`}
              >
                <div className="text-3xl font-bold text-white mb-2">
                  {option.value}
                </div>
                <div className="text-sm text-slate-300 font-medium">
                  {option.label}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {option.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Seleção de Dificuldade */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 mb-8 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-3xl">⚡</span>
            Dificuldade
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {difficultyOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setDifficulty(option.value)}
                className={`p-6 rounded-xl border-2 transition-all duration-300 flex items-start gap-4 ${
                  difficulty === option.value
                    ? 'border-green-500 bg-green-500/20 scale-105'
                    : 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${option.color} mt-1 flex-shrink-0`} />
                <div className="text-left flex-1">
                  <div className="text-xl font-bold text-white mb-1">
                    {option.label}
                  </div>
                  <div className="text-sm text-slate-400">
                    {option.desc}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Botão Iniciar */}
        <button
          onClick={startGame}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white text-2xl font-bold py-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 shadow-lg hover:shadow-green-500/50 hover:scale-105"
        >
          🎮 Iniciar Jogo
        </button>

        {/* Instruções */}
        <div className="mt-8 text-center text-slate-400 text-sm">
          <p>Clique nas suas peças (vermelhas) para movê-las</p>
          <p className="mt-1">Capture todas as peças do computador para vencer!</p>
        </div>
      </div>
    </div>
  )
}

export default Home
