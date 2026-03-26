export type Player = 'player' | 'computer'
export type PieceType = 'normal' | 'king'
export type Difficulty = 'easy' | 'normal' | 'hard' | 'hardcore'

export interface Position {
  row: number
  col: number
}

export interface Piece {
  id: string
  player: Player
  type: PieceType
  position: Position
}

export interface Move {
  from: Position
  to: Position
  capture?: Position
}

export interface GameState {
  pieces: Piece[]
  currentPlayer: Player
  selectedPiece: Piece | null
  validMoves: Move[]
  gameOver: boolean
  winner: Player | null
  difficulty: Difficulty
  pieceCount: number
}
