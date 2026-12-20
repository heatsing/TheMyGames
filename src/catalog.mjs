// Display order is independent of stable save IDs and the "Next game" loop.
// ID 4 is retired. Keep it unused to protect existing local saves.
// Each entry is a folder in src/games/ with a main.js. The thumbnail is /{i}.webp.
export const games = [
  {
    i: 15, slug: 'angry-chicken', entry: 'chicken', mode: 'arcade', nextId: 14,
    name: "Angry Chicken", cat: 'Quick Play',
    desc: "Slingshot distance game · Launch a chicken and see how far it flies.",
    help: "Pull back the slingshot and let go. Your chicken might flap, glide or dive. How far can you fly in Angry Chicken? Every meter counts.",
    base: 0, interval: 79
  },
  {
    i: 14, slug: 'dont-wake-him', entry: 'quiet', mode: 'arcade', nextId: 11,
    name: "Don’t Wake Him", cat: 'Quick Play',
    desc: "Don't Wake Him · Sneak a midnight snack without waking your roommate.",
    help: "Tear open the chips, pop a soda and sneak out of the bedroom. Time your moves with your roommate’s snores in this free stealth game.",
    base: 0, interval: 89
  },
  {
    i: 11, slug: 'dont-spill', entry: 'spill', mode: 'arcade', nextId: 12,
    name: "Don’t Spill", cat: 'Simulation',
    desc: "Don't Spill · Weave through a ramen shop with a full bowl. Mind the cat.",
    help: "Carry a bowl of hot ramen through a busy 3D restaurant. Hold to walk, slide to steer and ease past diners without spilling the broth.",
    base: 0, interval: 73
  },
  {
    i: 12, slug: 'automatic-door', entry: 'door', mode: 'arcade', nextId: 13,
    name: "Automatic Door", cat: 'Quick Play',
    desc: "Let the shoppers in. Keep the pigeons out.",
    help: "You control the automatic doors at the mall. Hold to open them for shoppers, then let go before a pigeon sneaks inside.",
    base: 0, interval: 79
  },
  {
    i: 13, slug: 'unplug-it', entry: 'unplug', mode: 'arcade', nextId: 10,
    name: "Unplug It", cat: 'Puzzle',
    desc: "Trace the tangled cords and pull the right plug.",
    help: "Follow a cable across a messy desk and pull the right plug. Solve six rounds before three mistakes leave the room in the dark.",
    base: 0, interval: 87
  },
  {
    i: 10, slug: 'extreme-balloon', entry: 'balloon', mode: 'arcade', nextId: 9,
    name: "Extreme Balloon", cat: 'Quick Play',
    desc: "Balloon game · A hand pump, a balloon and a hidden breaking point.",
    help: "Play Extreme Balloon, a hand pump balloon game. How close can you get to bursting?",
    base: 0, interval: 83
  },
  {
    i: 9, slug: 'pocket-sun', entry: 'sun', mode: 'arcade', nextId: 3,
    name: "Pocket Sun", cat: 'Simulation',
    desc: "Magnifying glass game · Explore 16 objects, sweep away ash to find 9 hidden charms, or trace patterns with light.",
    help: "Hold to focus and swipe the sparkle to uncover hidden charms. Pick a pattern to trace, draw your own design or save a picture.",
    base: 1256, interval: 43
  },
  {
    i: 3, slug: 'wok-star', entry: 'wok', mode: 'arcade', nextId: 2,
    name: "Wok Star", cat: 'Simulation',
    desc: "Stir fry six dishes · Cooking simulator · Fried rice, prawns, lo mein, tomato and egg, beef, kung pao chicken.",
    help: "Choose one of six dishes, chop the ingredients and control the flame. Toss, season and plate your stir-fry to see how it turned out.",
    base: 7162, interval: 53
  },
  {
    i: 2, slug: 'rock-paper-scissors', entry: 'hands', mode: 'arcade', nextId: 5,
    name: "Rock Paper Scissors", cat: 'Quick Play',
    desc: "Read three rivals. Break their patterns.",
    help: "Play three opponents who follow different patterns. Choose your throw and win three rounds first.",
    base: 4536, interval: 79
  },
  {
    i: 0, slug: 'toast-rescue', entry: 'toast', mode: 'arcade', nextId: 7,
    name: "Toast Rescue", cat: 'Quick Play',
    desc: "Slide, catch and dodge the burnt slices.",
    help: "Slide the plate under falling toast across four breakfast shifts. Catch buttered slices and avoid burnt ones.",
    base: 3248, interval: 107
  },
  {
    i: 7, slug: 'smoke-break', entry: 'smoke', mode: 'arcade', nextId: 8,
    name: "Smoke Break", cat: 'Simulation',
    desc: "Hold to draw, release to exhale and tap to flick the ash.",
    help: "Hold the cigarette to draw, release to exhale and tap to flick off ash. Swipe through the smoke or drag down to put it out.",
    base: 3917, interval: 97
  },
  {
    i: 6, slug: 'city-driver', entry: 'cab', mode: 'drive', nextId: 15,
    name: "City Driver", cat: 'Simulation',
    desc: "Drive across town and earn five stars.",
    help: "Choose a fare, meet your passenger and drive them across a 3D city. Use the arrow keys or hold and steer on the road.",
    base: 5814, interval: 67
  },
  {
    i: 1, slug: 'dinner-dash', entry: 'ride', mode: 'drive', nextId: 6,
    name: "Food Delivery Rush", subtitle: "3D Scooter Simulator", cat: 'Simulation',
    desc: "Dinner Dash · Food delivery simulator · Scooter rider · Deliver takeout across town.",
    help: "Three orders, 25 city blocks. Pick up the right bag, ride through traffic and hand the food to each customer. How much can you earn in one shift?",
    base: 12864, interval: 29
  },
  {
    i: 5, slug: 'charge-me', entry: 'battery', mode: 'battery', nextId: 0,
    name: "1% Battery", cat: 'Puzzle',
    desc: "One percent left. Eight charging challenges.",
    help: "Save your phone before it dies. Drag the cable through eight charging challenges.",
    base: 18642, interval: 23
  },
  {
    i: 8, slug: 'pocket-aquarium', entry: 'tank', mode: 'tank', nextId: 1,
    name: "Pocket Aquarium", cat: 'Simulation',
    desc: "Tend a living freshwater aquarium.",
    help: "Scatter flakes, clean the glass and watch your fish grow.",
    base: 9628, interval: 41
  },
].map(game => ({...game, url: '/games/' + game.slug + '/'}))

export const byId = new Map(games.map(game => [game.i, game]))
export const categories = ['All', ...new Set(['Simulation', 'Puzzle', 'Quick Play', ...games.map(g => g.cat)])]
