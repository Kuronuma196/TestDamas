import type { Piece, Position, Move, Player } from '@/types/game'

// ===============================================================
//  UTILIDADE BÁSICA
// ===============================================================

export function isValidPosition(pos: Position): boolean {
  return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8
}

export function getPieceAt(pieces: Piece[], pos: Position): Piece | null {
  return pieces.find(p => p.position.row === pos.row && p.position.col === pos.col) || null
}

// ===============================================================
//  CRIAÇÃO DO TABULEIRO INICIAL
// ===============================================================

export function createInitialPieces(pieceCount: number): Piece[] {
  const pieces: Piece[] = []

  const validPositions: Position[] = []
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) validPositions.push({ row, col })
    }
  }

  // Parte superior — computador
  const computerPositions = validPositions.filter(p => p.row < 3)
  for (let i = 0; i < pieceCount && i < computerPositions.length; i++) {
    pieces.push({
      id: `computer-${i}`,
      player: 'computer',
      type: 'normal',
      position: computerPositions[i]
    })
  }

  // Parte inferior — jogador
  const playerPositions = validPositions.filter(p => p.row > 4)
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

// ===============================================================
//  MOVIMENTAÇÃO BASE (SEM CADEIAS)
// ===============================================================

export function getValidMoves(piece: Piece, pieces: Piece[]): Move[] {
  return piece.type === 'king'
    ? getKingMoves(piece, pieces)
    : getNormalMoves(piece, pieces)
}

// ---------------------------------------------------------------
// Movimentos da peça normal
// ---------------------------------------------------------------
function getNormalMoves(piece: Piece, pieces: Piece[]): Move[] {
  const moves: Move[] = []
  const { row, col } = piece.position
  const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]] // anda para todos os lados (damas BR)

  // Movimentos simples (1 casa)
  dirs.forEach(([dr, dc]) => {
    const pos = { row: row + dr, col: col + dc }
    if (isValidPosition(pos) && !getPieceAt(pieces, pos))
      moves.push({ from: piece.position, to: pos })
  })

  // Capturas (1 peça, salto de 2 casas)
  dirs.forEach(([dr, dc]) => {
    const mid = { row: row + dr, col: col + dc }
    const end = { row: row + dr * 2, col: col + dc * 2 }

    const midPiece = getPieceAt(pieces, mid)
    if (
      isValidPosition(end) &&
      midPiece &&
      midPiece.player !== piece.player &&
      !getPieceAt(pieces, end)
    ) {
      moves.push({ from: piece.position, to: end, capture: mid })
    }
  })

  return moves
}

// ---------------------------------------------------------------
// Movimentos do REI (deslizante)
// ---------------------------------------------------------------
function getKingMoves(piece: Piece, pieces: Piece[]): Move[] {
  const moves: Move[] = []
  const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]]

  for (const [dr, dc] of dirs) {
    let r = piece.position.row + dr
    let c = piece.position.col + dc
    let captured: Piece | null = null

    while (isValidPosition({ row: r, col: c })) {
      const t = getPieceAt(pieces, { row: r, col: c })

      if (!t) {
        // movimentação simples ou casa após captura
        moves.push({
          from: piece.position,
          to: { row: r, col: c },
          ...(captured ? { capture: captured.position } : {})
        })
      } else {
        // encontrou peça
        if (t.player === piece.player) break // aliada → bloqueia
        if (captured) break // não pode ter 2 capturas seguidas no mesmo eixo
        captured = t
      }

      r += dr
      c += dc
    }
  }

  return moves
}

// ===============================================================
//  CAPTURAS MÚLTIPLAS (CADEIAS RECURSIVAS)
// ===============================================================

export function getCaptureChains(piece: Piece, pieces: Piece[]): Move[][] {
  const results: Move[][] = []
  const moves = getValidMoves(piece, pieces).filter(m => m.capture)

  if (moves.length === 0) return []

  for (const move of moves) {
    const updated = movePiece(pieces, move)
    const newPiece = getPieceAt(updated, move.to)!

    const nextChains = getCaptureChains(newPiece, updated)

    if (nextChains.length === 0) {
      results.push([move])
    } else {
      nextChains.forEach(c => results.push([move, ...c]))
    }
  }

  return results
}

// ===============================================================
//  TODOS OS MOVIMENTOS DO JOGADOR
// ===============================================================

export function getAllValidMoves(pieces: Piece[], player: Player): Move[] {
  let all: Move[] = []

  pieces
    .filter(p => p.player === player)
    .forEach(piece => {
      const caps = getCaptureChains(piece, pieces)
      if (caps.length > 0) {
        // Se uma peça pode capturar, TODAS as capturas viram opções
        caps.forEach(chain => {
          all.push({
            ...chain[0],
            chain
          })
        })
      } else {
        // movimentos normais apenas se nenhuma peça captura
        const moves = getValidMoves(piece, pieces)
        all = all.concat(moves.map(m => ({ ...m, pieceId: piece.id })))
      }
    })

  // Prioridade de captura
  const captures = all.filter(m => m.capture)
  return captures.length > 0 ? captures : all
}

// ===============================================================
//  MOVIMENTAÇÃO REAL DA PEÇA
// ===============================================================

export function movePiece(pieces: Piece[], move: Move): Piece[] {
  let newPieces = pieces.map(p => {
    if (p.position.row === move.from.row && p.position.col === move.from.col) {
      const np = { ...p, position: move.to }

      // Promoção
      if (np.player === 'player' && np.position.row === 0) np.type = 'king'
      if (np.player === 'computer' && np.position.row === 7) np.type = 'king'

      return np
    }
    return p
  })

  // remover peça capturada
  if (move.capture) {
    newPieces = newPieces.filter(
      p => !(p.position.row === move.capture!.row && p.position.col === move.capture!.col)
    )
  }

  return newPieces
}

// ===============================================================
//  FIM DE JOGO
// ===============================================================

export function checkWinner(pieces: Piece[]): Player | null {
  const playerPieces = pieces.filter(p => p.player === 'player')
  const computerPieces = pieces.filter(p => p.player === 'computer')

  if (playerPieces.length === 0) return 'computer'
  if (computerPieces.length === 0) return 'player'

  if (getAllValidMoves(pieces, 'player').length === 0) return 'computer'
  if (getAllValidMoves(pieces, 'computer').length === 0) return 'player'

  return null
}