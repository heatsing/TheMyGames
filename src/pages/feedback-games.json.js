import { games } from '../catalog.mjs'

// Share the active game list with PHP without a second hand-maintained registry.
export function GET() {
  return Response.json(Object.fromEntries(games.map(({slug, name}) => [slug, name])))
}
