import { games } from '../catalog.mjs'

// Stable numeric game IDs survive changes to titles and URLs.
export function GET() {
  return Response.json(games.map(game => game.i))
}
