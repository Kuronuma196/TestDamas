import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Board from '@/components/Board'
import GameOver from '@/components/GameOver'
import type { GameState, Position, Piece, Move } from '@/types/game'
import { createInitialPieces, getValidMoves, movePiece, checkWinner, getPieceAt } from '@/utils/gameLogic'
import { getComputerMove } from '@/utils/ai'

function Game() {
  const location = useLocation()
  const navigate = useNavigate()
  const { pieceCount = 8, difficulty = 'normal' } = location.state || {}

  const [gameState, setGameState] = useState<GameState>({
    pieces: createInitialPieces(pieceCount),
    currentPlayer: 'player',
    selectedPiece: null,
    validMoves: [],
    gameOver: false,
    winner: null,
    difficulty,
    pieceCount
  })

  // Verificar vencedor
  useEffect(() => {
    const winner = checkWinner(gameState.pieces)
    if (winner && !gameState.gameOver) {
      setGameState(prev => ({ ...prev, gameOver: true, winner }))
    }
  }, [gameState.pieces, gameState.gameOver])

  // Turno do computador
  useEffect(() => {
    if (gameState.currentPlayer === 'computer' && !gameState.gameOver) {
      const timer = setTimeout(() => {
        const move = getComputerMove(gameState.pieces, gameState.difficulty)
        if (move) {
          const newPieces = movePiece(gameState.pieces, move)
          setGameState(prev => ({
            ...prev,
            pieces: newPieces,
            currentPlayer: 'player',
            selectedPiece: null,
            validMoves: []
          }))
        }
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [gameState.currentPlayer, gameState.pieces, gameState.gameOver, gameState.difficulty])

  const handleSquareClick = (pos: Position) => {
    if (gameState.currentPlayer !== 'player' || gameState.gameOver) return

    const clickedPiece = getPieceAt(gameState.pieces, pos)

    // Selecionar peça do jogador
    if (clickedPiece && clickedPiece.player === 'player') {
      const moves = getValidMoves(clickedPiece, gameState.pieces)
      setGameState(prev => ({
        ...prev,
        selectedPiece: clickedPiece,
        validMoves: moves
      }))
      return
    }

    // Mover peça selecionada
    if (gameState.selectedPiece) {
      const move = gameState.validMoves.find(m => m.to.row === pos.row && m.to.col === pos.col)
      if (move) {
        const newPieces = movePiece(gameState.pieces, move)
        
        // Verificar se há mais capturas disponíveis
        const movedPiece = newPieces.find(p => 
          p.position.row === move.to.row && p.position.col === move.to.col
        )
        
        let hasMoreCaptures = false
        if (movedPiece && move.capture) {
          const nextMoves = getValidMoves(movedPiece, newPieces)
          hasMoreCaptures = nextMoves.some(m => m.capture)
        }
        
        if (hasMoreCaptures && movedPiece) {
          // Continuar com a mesma peça se houver mais capturas
          const nextMoves = getValidMoves(movedPiece, newPieces)
          setGameState(prev => ({
            ...prev,
            pieces: newPieces,
            selectedPiece: movedPiece,
            validMoves: nextMoves.filter(m => m.capture)
          }))
        } else {
          // Passar a vez para o computador
          setGameState(prev => ({
            ...prev,
            pieces: newPieces,
            currentPlayer: 'computer',
            selectedPiece: null,
            validMoves: []
          }))
        }
      }
    }
  }

  const restartGame = () => {
    setGameState({
      pieces: createInitialPieces(pieceCount),
      currentPlayer: 'player',
      selectedPiece: null,
      validMoves: [],
      gameOver: false,
      winner: null,
      difficulty,
      pieceCount
    })
  }

  const playerPieces = gameState.pieces.filter(p => p.player === 'player').length
  const computerPieces = gameState.pieces.filter(p => p.player === 'computer').length

  const difficultyLabels = {
    easy: 'Fácil',
    normal: 'Normal',
    hard: 'Difícil',
    hardcore: 'Hardcore'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4">
      {/* Cabeçalho */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
          Damas em JS
        </h1>
        <div className="flex items-center justify-center gap-4 text-sm text-slate-400">
          <span>Dificuldade: {difficultyLabels[gameState.difficulty]}</span>
          <span>•</span>
          <span>{pieceCount} Peças</span>
        </div>
      </div>

      {/* Placar */}
      <div className="mb-6 flex items-center gap-8">
        {/* Jogador */}
        <div className="flex items-center gap-3 bg-slate-800/50 backdrop-blur-sm px-6 py-3 rounded-xl border-2 border-slate-700">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-red-600" />
          <div>
            <div className="text-sm text-slate-400">Você</div>
            <div className="text-2xl font-bold text-white">{playerPieces}</div>
          </div>
        </div>

        {/* Indicador de Turno */}
        <div className="text-3xl">
          {gameState.currentPlayer === 'player' ? '👉' : '👈'}
        </div>

        {/* Computador */}
        <div className="flex items-center gap-3 bg-slate-800/50 backdrop-blur-sm px-6 py-3 rounded-xl border-2 border-slate-700">
          <div>
            <div className="text-sm text-slate-400">Computador</div>
            <div className="text-2xl font-bold text-white">{computerPieces}</div>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-900 to-slate-800 border-2 border-slate-600" />
        </div>
      </div>

      {/* Tabuleiro */}
      <Board
        pieces={gameState.pieces}
        selectedPiece={gameState.selectedPiece}
        validMoves={gameState.validMoves}
        onSquareClick={handleSquareClick}
      />

      {/* Status */}
      <div className="mt-6 text-center">
        {gameState.currentPlayer === 'player' ? (
          <p className="text-xl text-green-400 font-bold">
            🎮 Sua vez!
          </p>
        ) : (
          <p className="text-xl text-yellow-400 font-bold animate-pulse">
            🤖 Computador pensando...
          </p>
        )}
      </div>

      {/* Botão Voltar */}
      <button
        onClick={() => navigate('/')}
        className="mt-6 bg-slate-700 text-white px-8 py-3 rounded-xl hover:bg-slate-600 transition-all duration-300 font-bold"
      >
        ← Voltar ao Menu
      </button>

      {/* Modal de Fim de Jogo */}
      {gameState.gameOver && gameState.winner && (
        <GameOver winner={gameState.winner} onRestart={restartGame} />
      )}
    </div>
  )
}

export default Game
