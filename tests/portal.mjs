import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { games, playerBase } from '../src/catalog.mjs'

const root = new URL('../', import.meta.url)
const dist = new URL('dist/', root)
const read = path => readFileSync(new URL(path, dist), 'utf8')
const origin = 'https://themygames.com'
const ids = games.map(game => game.i)
const byId = new Map(games.map(game => [game.i, game]))

// Existing local saves, bookmarks and favorites must survive reordering and additions.
const legacy = [
  'toast-rescue', 'dinner-dash', 'rock-paper-scissors', 'wok-star', undefined, // Permanently retired ID 4
  'charge-me', 'city-driver', 'smoke-break', 'pocket-aquarium'
]
legacy.forEach((slug, i) => assert.equal(byId.get(i)?.slug, slug, 'Legacy ID ' + i))
assert.deepEqual(ids.filter(i => i < legacy.length), [3, 2, 0, 7, 6, 1, 5, 8])
for (const key of ['i', 'slug', 'entry']) {
  assert.equal(new Set(games.map(game => game[key])).size, games.length, 'Duplicate ' + key)
}

const visited = new Set()
let cursor = ids[0]
while (!visited.has(cursor)) {
  assert.ok(byId.has(cursor), 'Unknown next game ' + cursor)
  visited.add(cursor)
  cursor = byId.get(cursor).nextId
}
assert.equal(cursor, ids[0], 'Next must loop back to the starting game')
assert.equal(visited.size, games.length, 'Next must reach every game')

const files = readdirSync(dist, { recursive: true })
for (const retired of ['4.webp', 'interviewer.webp']) assert(!files.includes(retired))
const urls = new Set()
for (const file of files) {
  if (/\.(?:html|m?js|css|xml|json)$/i.test(file)) {
    assert.doesNotMatch(read(file), /\/api\/players|\bDemo\b/, 'Unexpected API or Demo reference in ' + file)
  }
  if (file.endsWith('.js')) assert(!read(file).includes('/interview/main.js'))
  if (/^sitemap[\w-]*\.xml$/.test(file)) {
    for (const [, url] of read(file).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) urls.add(url)
  }
}

// Inspect individual tags without depending on attribute order, quoting or whitespace.
function tags(html, name) {
  return html.match(new RegExp('<' + name + '\\b[^>]*>', 'gi')) ?? []
}
function attr(tag, key) {
  const m = tag?.match(new RegExp('\\s' + key + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'))
  return m?.[1] ?? m?.[2] ?? m?.[3]
}
function page(path) {
  const html = read(path.slice(1) + 'index.html')
  const canonical = tags(html, 'link').filter(t => attr(t, 'rel') === 'canonical')
  assert.deepEqual(canonical.map(t => attr(t, 'href')), [origin + path], 'Canonical for ' + path)
  assert.ok(urls.has(origin + path), 'Missing sitemap URL ' + path)
  return html
}

const home = page('/')
assert.equal(playerBase, 1000)
assert.deepEqual(JSON.parse(read('player-games.json')), ids)
assert.match(home, /1,000 virtual plays/)
assert(!home.includes('data-interval='))
assert.equal(byId.get(10).url, '/games/extreme-balloon/')
assert(!urls.has(origin + '/games/one-more-puff/'))
assert(!home.includes('/games/one-more-puff/'))
assert(!urls.has(origin + '/games/the-interview/'))
assert(!home.includes('/games/the-interview/'))
const feedbackGames=JSON.parse(read('feedback-games.json'))
const cards = home.match(/<article\b[^>]*>[\s\S]*?<\/article>/gi) ?? []
assert.deepEqual(cards.map(card => attr(tags(card, 'article')[0], 'data-id')), ids.map(String))
for (const [index, game] of games.entries()) {
  const { i, slug, name, url, entry, mode, nextId } = game
  assert.ok(Number.isSafeInteger(i) && i >= 0)
  assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  assert.equal(url, '/games/' + slug + '/')
  assert.ok(name.trim() && ['arcade', 'drive', 'battery', 'tank'].includes(mode), slug)
  for (const path of ['src/games/' + entry + '/main.js', 'public/' + i + '.webp', 'dist/' + i + '.webp']) {
    const file = new URL(path, root)
    assert.ok(statSync(file).size > 0, 'Empty file ' + fileURLToPath(file))
  }
  const card = cards[index]
  assert.ok(card.includes('<h2>' + name + '</h2>'), 'Card title ' + slug)
  assert.ok(card.includes('aria-label="Favorite ' + name + '"'), 'Favorite label ' + slug)
  assert.ok(tags(card, 'a').some(t => attr(t, 'href') === url), 'Card link ' + slug)
  assert.ok(tags(card, 'img').some(t => attr(t, 'src') === '/' + i + '.webp'), 'Cover ' + slug)
  const players = tags(card, 'small').find(t => attr(t, 'class')?.split(/\s+/).includes('players'))
  assert.equal(attr(players, 'data-start'), String(playerBase), 'Play count ' + slug)
  assert.ok(card.includes('<span>1,000 plays</span>'), slug)
  const source = readFileSync(new URL('src/games/' + entry + '/main.js', root), 'utf8')
  const shared = source.includes("from '../mini/shell.js'") && /\bmount\(/.test(source)
  const player = shared ? readFileSync(new URL('src/games/mini/shell.js', root), 'utf8') : source
  assert.ok(player.includes('markPlayed'), 'No play event for ' + slug)
  assert.equal(feedbackGames[slug],name,'Feedback entry '+slug)
  const html = page(url)
  if(game.coverAlt){
    const metadata=tags(html,'meta')
    const meta=(key)=>attr(metadata.find(t=>(attr(t,'property')??attr(t,'name'))===key),'content')
    assert.equal(meta('og:url'),origin+url,slug)
    assert.equal(meta('og:image'),origin+'/'+i+'.webp',slug)
    assert.equal(meta('og:image:alt'),game.coverAlt,slug)
    assert.equal(meta('twitter:image'),meta('og:image'),slug)
    assert.equal(meta('twitter:card'),'summary_large_image',slug)
    assert.equal(readFileSync(new URL(i+'.webp',dist)).toString('ascii',8,12),'WEBP',slug)
  }
  assert.ok(html.includes('<h1>' + name + '</h1>'), 'Game heading ' + slug)
  const title = [name,game.subtitle].filter(Boolean).join(' – ')
  assert.ok(html.includes('<title>' + title + ' | TheMyGames</title>'), 'Page title ' + slug)
  const stage = tags(html, 'section').find(t => attr(t, 'data-i') === String(i))
  assert.equal(attr(stage, 'data-entry'), entry, 'Game entry ' + slug)
  const next = tags(html, 'a').find(t => attr(t, 'id') === 'next')
  assert.equal(attr(next, 'href'), byId.get(nextId).url, 'Next link ' + slug)
}
console.log('Portal passed: ' + games.length + ' static games, stable IDs, covers, navigation, canonical URLs and sitemap.')
