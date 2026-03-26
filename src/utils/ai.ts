import type { Piece, Move, Difficulty } from '@/types/game'
import { getAllValidMoves, movePiece, getPieceAt } from './gameLogic'

function evaluateBoard(pieces: Piece[]): number {
  let score = 0
  
  pieces.forEach(piece => {
    const pieceValue = piece.type === 'king' ? 15 : 10
    const positionValue = piece.player === 'computer' ? piece.position.row : (7 - piece.position.row)
    
    if (piece.player === 'computer') {
      score += pieceValue + positionValue * 0.5
    } else {
      score -= pieceValue + positionValue * 0.5
    }
  })
  
  return score
}

function minimax(
  pieces: Piece[], 
  depth: number, 
  isMaximizing: boolean, 
  alpha: number, 
  beta: number
): number {
  if (depth === 0) {
    return evaluateBoard(pieces)
  }
  
  const player = isMaximizing ? 'computer' : 'player'
  const moves = getAllValidMoves(pieces, player)
  
  if (moves.length === 0) {
    return isMaximizing ? -10000 : 10000
  }
  
  if (isMaximizing) {
    let maxEval = -Infinity
    for (const move of moves) {
      const newPieces = movePiece(pieces, move)
      const evaluation = minimax(newPieces, depth - 1, false, alpha, beta)
      maxEval = Math.max(maxEval, evaluation)
      alpha = Math.max(alpha, evaluation)
      if (beta <= alpha) break
    }
    return maxEval
  } else {
    let minEval = Infinity
    for (const move of moves) {
      const newPieces = movePiece(pieces, move)
      const evaluation = minimax(newPieces, depth - 1, true, alpha, beta)
      minEval = Math.min(minEval, evaluation)
      beta = Math.min(beta, evaluation)
      if (beta <= alpha) break
    }
    return minEval
  }
}

export function getComputerMove(pieces: Piece[], difficulty: Difficulty): Move | null {
  const moves = getAllValidMoves(pieces, 'computer')
  
  if (moves.length === 0) return null
  
  // Fácil: Movimento aleatório
  if (difficulty === 'easy') {
    return moves[Math.floor(Math.random() * moves.length)]
  }
  
  // Normal: 70% melhor movimento, 30% aleatório
  if (difficulty === 'normal') {
    if (Math.random() < 0.3) {
      return moves[Math.floor(Math.random() * moves.length)]
    }
  }
  
  // Difícil e Hardcore: Usar minimax
  const depth = difficulty === 'normal' ? 3 : difficulty === 'hard' ? 5 : 7
  
  let bestMove = moves[0]
  let bestValue = -Infinity
  
  for (const move of moves) {
    const newPieces = movePiece(pieces, move)
    const moveValue = minimax(newPieces, depth - 1, false, -Infinity, Infinity)
    
    // Adicionar um pouco de aleatoriedade para evitar jogos muito previsíveis
    const randomFactor = difficulty === 'hardcore' ? 0 : Math.random() * 2
    const finalValue = moveValue + randomFactor
    
    if (finalValue > bestValue) {
      bestValue = finalValue
      bestMove = move
    }
  }
  
  return bestMove
}
