import type { RouteObject } from 'react-router-dom'
import Home from '@/pages/Home'
import Game from '@/pages/Game'
import { useRoutes } from 'react-router-dom'

// Used in @/prerender.tsx
export const routes: RouteObject[] = [
  { path: '/', element: <Home /> },
  { path: '/jogo', element: <Game /> },
]

function App() {
  return useRoutes(routes)
}

export default App
