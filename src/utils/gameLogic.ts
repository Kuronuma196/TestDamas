import type { Piece, Position, Move, Player, PieceType } from '@/types/game'

export function createInitialPieces(pieceCount: number): Piece[] {
  const pieces: Piece[] = []
  
  // Posições válidas no tabuleiro de damas (casas escuras)
  const validPositions: Position[] = []
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      // Apenas casas escuras (soma de linha + coluna é ímpar)
      if ((row + col) % 2 === 1) {
        validPositions.push({ row, col })
      }
    }
  }
  
  // Peças do computador (parte superior, linhas 0-2)
  const computerPositions = validPositions.filter(pos => pos.row < 3)
  for (let i = 0; i < pieceCount && i < computerPositions.length; i++) {
    pieces.push({
      id: `computer-${i}`,
      player: 'computer',
      type: 'normal',
      position: computerPositions[i]
    })
  }
  
  // Peças do jogador (parte inferior, linhas 5-7)
  const playerPositions = validPositions.filter(pos => pos.row > 4)
  for (let i = 0; i < pieceCount && i < playerPositions.length; i++) {
    pieces.push({
      id: `player-${i}`,
      player: 'player',
      type: 'normal',
      position: playerPositions[i]
    })
  }

  return pieces
}

export function isValidPosition(pos: Position): boolean {
  return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8
}

export function getPieceAt(pieces: Piece[], pos: Position): Piece | null {
  return pieces.find(p => p.position.row === pos.row && p.position.col === pos.col) || null
}

export function getValidMoves(piece: Piece, pieces: Piece[]): Move[] {
  const moves: Move[] = []
  const { row, col } = piece.position
  
  // Direções de movimento
  const directions = piece.type === 'king' 
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] // Rei move em todas as direções
    : piece.player === 'player'
    ? [[-1, -1], [-1, 1]] // Jogador move para cima
    : [[1, -1], [1, 1]] // Computador move para baixo

  // Movimentos simples
  for (const [dRow, dCol] of directions) {
    const newPos: Position = { row: row + dRow, col: col + dCol }
    if (isValidPosition(newPos) && !getPieceAt(pieces, newPos)) {
      moves.push({ from: piece.position, to: newPos })
    }
  }

  // Capturas (em todas as direções para todas as peças)
  const captureDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
  for (const [dRow, dCol] of captureDirections) {
    const capturePos: Position = { row: row + dRow, col: col + dCol }
    const landPos: Position = { row: row + dRow * 2, col: col + dCol * 2 }
    
    const capturedPiece = getPieceAt(pieces, capturePos)
    if (
      isValidPosition(landPos) &&
      capturedPiece &&
      capturedPiece.player !== piece.player &&
      !getPieceAt(pieces, landPos)
    ) {
      moves.push({ from: piece.position, to: landPos, capture: capturePos })
    }
  }

  return moves
}

export function getAllValidMoves(pieces: Piece[], player: Player): Move[] {
  const playerPieces = pieces.filter(p => p.player === player)
  let allMoves: Move[] = []
  
  playerPieces.forEach(piece => {
    const moves = getValidMoves(piece, pieces)
    allMoves = allMoves.concat(moves.map(m => ({ ...m, pieceId: piece.id })))
  })
  
  // Priorizar capturas
  const captures = allMoves.filter(m => m.capture)
  return captures.length > 0 ? captures : allMoves
}

export function movePiece(pieces: Piece[], move: Move): Piece[] {
  const newPieces = pieces.map(p => {
    if (p.position.row === move.from.row && p.position.col === move.from.col) {
      const newPiece = { ...p, position: move.to }
      
      // Promover a rei
      if (newPiece.player === 'player' && newPiece.position.row === 0) {
        newPiece.type = 'king'
      } else if (newPiece.player === 'computer' && newPiece.position.row === 7) {
        newPiece.type = 'king'
      }
      
      return newPiece
    }
    return p
  })

  // Remover peça capturada
  if (move.capture) {
    return newPieces.filter(p => 
      !(p.position.row === move.capture!.row && p.position.col === move.capture!.col)
    )
  }

  return newPieces
}

export function checkWinner(pieces: Piece[]): Player | null {
  const playerPieces = pieces.filter(p => p.player === 'player')
  const computerPieces = pieces.filter(p => p.player === 'computer')
  
  if (playerPieces.length === 0) return 'computer'
  if (computerPieces.length === 0) return 'player'
  
  // Verificar se há movimentos válidos
  const playerMoves = getAllValidMoves(pieces, 'player')
  const computerMoves = getAllValidMoves(pieces, 'computer')
  
  if (playerMoves.length === 0) return 'computer'
  if (computerMoves.length === 0) return 'player'
  
  return null
}
