import type { Piece, Position, Move } from '@/types/game'

interface BoardProps {
  pieces: Piece[]
  selectedPiece: Piece | null
  validMoves: Move[]
  onSquareClick: (pos: Position) => void
}

function Board({ pieces, selectedPiece, validMoves, onSquareClick }: BoardProps) {
  const getPieceAt = (row: number, col: number): Piece | null => {
    return pieces.find(p => p.position.row === row && p.position.col === col) || null
  }

  const isValidMove = (row: number, col: number): boolean => {
    return validMoves.some(m => m.to.row === row && m.to.col === col)
  }

  const isSelected = (row: number, col: number): boolean => {
    return selectedPiece?.position.row === row && selectedPiece?.position.col === col
  }

  return (
    <div className="inline-block bg-slate-800 p-4 rounded-xl shadow-2xl border-4 border-slate-700">
      <div className="grid grid-cols-8 gap-0">
        {Array.from({ length: 8 }).map((_, row) =>
          Array.from({ length: 8 }).map((_, col) => {
            const isDark = (row + col) % 2 === 1
            const piece = getPieceAt(row, col)
            const isValid = isValidMove(row, col)
            const selected = isSelected(row, col)

            return (
              <button
                key={`${row}-${col}`}
                onClick={() => onSquareClick({ row, col })}
                className={`w-16 h-16 md:w-20 md:h-20 relative transition-all duration-200 ${
                  isDark
                    ? selected
                      ? 'bg-yellow-600'
                      : 'bg-slate-600'
                    : 'bg-slate-300'
                } ${
                  isValid ? 'ring-4 ring-green-400 ring-inset' : ''
                } ${
                  piece?.player === 'player' && !selected ? 'hover:ring-2 hover:ring-yellow-400 hover:ring-inset' : ''
                }`}
              >
                {piece && (
                  <div className={`absolute inset-0 flex items-center justify-center`}>
                    <div
                      className={`w-12 h-12 md:w-14 md:h-14 rounded-full shadow-lg flex items-center justify-center font-bold text-xl transition-transform duration-200 ${
                        piece.player === 'player'
                          ? 'bg-gradient-to-br from-red-500 to-red-600 text-white'
                          : 'bg-gradient-to-br from-slate-900 to-slate-800 text-white border-2 border-slate-600'
                      } ${selected ? 'scale-110' : 'hover:scale-105'}`}
                    >
                      {piece.type === 'king' && '👑'}
                    </div>
                  </div>
                )}
                {isValid && !piece && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-green-400 animate-pulse" />
                  </div>
                )}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Board
