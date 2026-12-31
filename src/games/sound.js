// A deliberate sound change applies to the next game too. Until then,
// preserve the player's saved preference for each individual game.
export function soundEnabled(fallback = true) {
  const pref = window.read?.('game-sound')
  return pref === 'on' || (pref !== 'off' && fallback)
}

export function saveSound(enabled) {
  window.save?.('game-sound', enabled ? 'on' : 'off')
}
