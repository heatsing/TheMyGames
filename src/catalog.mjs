// Display order is independent of stable save IDs and the "Next game" loop.
// ID 4 is retired. Keep it unused to protect existing local saves.
// Each entry is a folder in src/games/ with a main.js. The thumbnail is /{i}.webp.
export const playerBase = 1000
export const games = [
  {
    i: 30, slug: 'pass-the-yawn', entry: 'yawn', mode: 'arcade', nextId: 31,
    name: "Pass the Yawn", cat: 'Quick Play',
    coverAlt: "A huge yawn spreads across a row of sleepy coworkers.",
    desc: "Contagious yawns · Start a chain reaction in a sleepy meeting.",
    help: "Pick one person to start a yawn. Watch who sees it spread, then try a different starting point to get the whole room yawning."
  },
  {
    i: 31, slug: 'who-farted', entry: 'lift', mode: 'arcade', nextId: 32,
    name: "Who Farted?", cat: 'Puzzle',
    coverAlt: "A dog and two passengers caught in a suspicious green cloud in an elevator.",
    desc: "Elevator detective game · Replay the reactions and find the culprit.",
    help: "Eight suspects, one very awkward elevator ride. Watch the reactions, replay the scene and pick the culprit before the big reveal."
  },
  {
    i: 32, slug: 'wrong-line-again', entry: 'queue', mode: 'arcade', nextId: 28,
    name: "Wrong Line Again", cat: 'Simulation',
    coverAlt: "A shopper caught between a roll of coupons and a mountain of cans at checkout.",
    desc: "Supermarket checkout simulator · Which grocery queue will move fastest?",
    help: "Choose a checkout line and switch once if you dare. See how long you waited and what would have happened if you had stayed put."
  },
  {
    i: 28, slug: 'copy-cat', entry: 'copier', mode: 'arcade', nextId: 29,
    name: "Copy Cat", cat: 'Simulation',
    desc: "Cat photocopier · Drag a kitten to make a funny black-and-white scan.",
    help: "Slide a cat across a moving scanner to make a long cat, a tiny cat or a whole parade of faces. Print your creation, save a PNG or share it with a friend."
  },
  {
    i: 29, slug: 'will-it-flush', entry: 'flush', mode: 'arcade', nextId: 17,
    name: "Will It Flush?", cat: 'Simulation',
    desc: "Toilet physics sandbox · Try a rubber duck, a phone or a whole sofa.",
    help: "Drop objects into a cartoon toilet and hit Flush. Experiment with strange combinations, clear clogs, mop up floods and collect secret outcomes."
  },
  {
    i: 17, slug: 'just-a-trim', entry: 'trim', mode: 'arcade', nextId: 18,
    name: "Just a Trim", cat: 'Simulation',
    desc: "Barbershop haircut game · Follow the reference photo with clippers.",
    help: "Match a haircut with the clippers and watch your client’s face. Undo a slip, then compare the before photo and your cut with the request."
  },
  {
    i: 18, slug: 'itll-fit', entry: 'pack', mode: 'arcade', nextId: 19,
    name: "It’ll Fit", cat: 'Puzzle',
    desc: "It'll Fit · Pack a suitcase, squash clothes and zip it shut.",
    help: "Pack a suitcase with as much value as you can. Press down on the lid and pull the zipper. If it bursts, move the marked stack and try again."
  },
  {
    i: 19, slug: 'tablecloth-trick', entry: 'cloth', mode: 'arcade', nextId: 20,
    name: "Tablecloth Trick", cat: 'Quick Play',
    desc: "Swipe the cloth out from under the dishes.",
    help: "Flick the tablecloth to the right. Watch the slow-motion replay to see which dish tipped first, then try a faster, flatter swipe."
  },
  {
    i: 20, slug: 'move-the-couch', entry: 'couch', mode: 'arcade', nextId: 21,
    name: "Move the Couch", cat: 'Puzzle',
    desc: "Rotate a sofa around corners in a furniture moving puzzle.",
    help: "Drag and rotate a couch through tight rooms. Find a way around the walls and deliver the sofa with as few bumps as possible."
  },
  {
    i: 21, slug: 'perfect-half', entry: 'half', mode: 'arcade', nextId: 22,
    name: "Perfect Half", cat: 'Quick Play',
    desc: "Slice a pizza and more in a 50/50 precision challenge.",
    help: "Can you split it exactly in half? Slice six foods with one straight swipe each, compare the areas and aim for a perfect 50/50 cut."
  },
  {
    i: 22, slug: 'walk-me', entry: 'walk', mode: 'arcade', nextId: 23,
    name: "Walk Me!", cat: 'Quick Play',
    desc: "Dog walking game · Dodge cones, collect bones and chase squirrels.",
    help: "Try to walk a dog with a mind of its own. Steer past cones, collect bones and keep the leash slack when a squirrel appears."
  },
  {
    i: 23, slug: 'one-trip-only', entry: 'bags', mode: 'arcade', nextId: 24,
    name: "One Trip Only", cat: 'Simulation',
    desc: "Grocery bag balancing game · Load up and carry everything home.",
    help: "Balance the bags and lean left or right on the walk home. Tap the side of the first slipping bag to catch it. Each kilogram delivered earns 100 points."
  },
  {
    i: 24, slug: 'save-the-egg', entry: 'egg', mode: 'arcade', nextId: 25,
    name: "Save the Egg", cat: 'Quick Play',
    desc: "Catch falling eggs with a soft landing.",
    help: "Catch 11 falling eggs across eight floors. Lower the cushion for a soft landing and watch for the second egg in each double drop."
  },
  {
    i: 25, slug: 'mosquito-hunt', entry: 'mosquito', mode: 'arcade', nextId: 26,
    name: "Mosquito Hunt", cat: 'Quick Play',
    desc: "Find the buzzing mosquito and swat it before the lights go out.",
    help: "Hunt mosquitoes in the dark by following the buzz or the ripples. Turn on the light and swat the swarm. Watch out for fakes!"
  },
  {
    i: 26, slug: 'claw-master', entry: 'claw', mode: 'arcade', nextId: 27,
    name: "Claw Master", cat: 'Simulation',
    desc: "Claw machine game · Swing, drop and collect plush toys.",
    help: "Steady the swinging claw and time the drop. You get five tries to collect plush toys. Can you catch the rare crowned bear?"
  },
  {
    i: 27, slug: 'straw-trouble', entry: 'straw', mode: 'arcade', nextId: 16,
    name: "Straw Trouble", cat: 'Quick Play',
    desc: "Boba tea game · Poke a straw through the seal without a splash.",
    help: "Pull up and release to pop five bubble tea seals. Watch the strength gauge and adjust for each lid to avoid a shower of tapioca pearls."
  },
  {
    i: 16, slug: 'smile-please', entry: 'smile', mode: 'arcade', nextId: 15,
    name: "Smile, Please!", cat: 'Quick Play',
    desc: "Family photo timing game · Catch everyone smiling before the pets jump in.",
    help: "Time your shot to catch everyone smiling in eight groups of 3 to 30. Compare each retake with your best photo and save your favorite."
  },
  {
    i: 15, slug: 'angry-chicken', entry: 'chicken', mode: 'arcade', nextId: 14,
    name: "Angry Chicken", cat: 'Quick Play',
    desc: "Slingshot distance game · Launch a chicken and see how far it flies.",
    help: "Pull back the slingshot and let go. Your chicken might flap, glide or dive. How far can you fly in Angry Chicken? Every meter counts."
  },
  {
    i: 14, slug: 'dont-wake-him', entry: 'quiet', mode: 'arcade', nextId: 11,
    name: "Don’t Wake Him", cat: 'Quick Play',
    desc: "Don't Wake Him · Sneak a midnight snack without waking your roommate.",
    help: "Sneak a snack, mute the alarm and lift the keys without waking your roommate. Move while he snores and freeze when he opens an eye."
  },
  {
    i: 11, slug: 'dont-spill', entry: 'spill', mode: 'arcade', nextId: 12,
    name: "Don’t Spill", cat: 'Simulation',
    desc: "Don't Spill · Weave through a ramen shop with a full bowl. Mind the cat.",
    help: "Carry hot ramen through a busy 3D restaurant. Hold to walk, slide down to tiptoe over puddles and avoid diners standing up in the aisle."
  },
  {
    i: 12, slug: 'automatic-door', entry: 'door', mode: 'arcade', nextId: 13,
    name: "Automatic Door", cat: 'Quick Play',
    desc: "Let the shoppers in. Keep the animals out.",
    help: "Hold to open the mall doors for shoppers and delivery drivers. Some people turn back. Close the doors before a cat, dog or pigeon slips in."
  },
  {
    i: 13, slug: 'unplug-it', entry: 'unplug', mode: 'arcade', nextId: 10,
    name: "Unplug It", cat: 'Puzzle',
    desc: "Trace the tangled cords and pull the right plug.",
    help: "Trace tangled cables across a desk and unplug the right device. A wrong pull can send toast flying. Solve six rounds before the lights go out."
  },
  {
    i: 10, slug: 'extreme-balloon', entry: 'balloon', mode: 'arcade', nextId: 9,
    name: "Extreme Balloon", cat: 'Quick Play',
    desc: "Balloon game · A hand pump, a balloon and a hidden breaking point.",
    help: "Play Extreme Balloon, a hand pump balloon game. How close can you get to bursting?"
  },
  {
    i: 9, slug: 'pocket-sun', entry: 'sun', mode: 'arcade', nextId: 3,
    name: "Pocket Sun", cat: 'Simulation',
    desc: "Magnifying glass game · Explore 16 objects, sweep away ash to find 9 hidden charms, or trace patterns with light.",
    help: "Focus the light to uncover hidden charms. Trace a pattern, try mirror drawing or return to a sketch saved on this device."
  },
  {
    i: 3, slug: 'wok-star', entry: 'wok', mode: 'arcade', nextId: 2,
    name: "Wok Star", cat: 'Simulation',
    desc: "Stir fry six dishes · Cooking simulator · Fried rice, prawns, lo mein, tomato and egg, beef, kung pao chicken.",
    help: "Choose one of six dishes, chop the ingredients and control the flame. Toss, season and plate your stir-fry. If it gets too hot, use your one chance to cool it down."
  },
  {
    i: 2, slug: 'rock-paper-scissors', entry: 'hands', mode: 'arcade', nextId: 5,
    name: "Rock Paper Scissors", cat: 'Quick Play',
    desc: "Read three rivals. Break their patterns.",
    help: "Read your rival’s last three throws and win three rounds first. Try a mystery opponent once you know the patterns."
  },
  {
    i: 0, slug: 'toast-rescue', entry: 'toast', mode: 'arcade', nextId: 7,
    name: "Toast Rescue", cat: 'Quick Play',
    desc: "Slide, catch and dodge the burnt slices.",
    help: "Slide the plate under falling toast across four breakfast shifts. Catch good slices and dodge burnt ones. Get three right in a row to slow the next drop."
  },
  {
    i: 7, slug: 'smoke-break', entry: 'smoke', mode: 'arcade', nextId: 8,
    name: "Smoke Break", cat: 'Simulation',
    desc: "Hold to draw, release to exhale and tap to flick the ash.",
    help: "Hold the cigarette to draw, release to exhale and tap to flick off ash. Drag down to put it out. Turn on Rain to draw on the misted window, even with sound off."
  },
  {
    i: 6, slug: 'city-driver', entry: 'cab', mode: 'drive', nextId: 30,
    name: "City Driver", cat: 'Simulation',
    desc: "Drive across town and earn five stars.",
    help: "Choose a fare and drive across a 3D city. Follow your passenger’s requests and stop right on the mark for a bonus."
  },
  {
    i: 1, slug: 'dinner-dash', entry: 'ride', mode: 'drive', nextId: 6,
    name: "Food Delivery Rush", subtitle: "3D Scooter Simulator", cat: 'Simulation',
    desc: "Dinner Dash · Food delivery simulator · Scooter rider · Deliver takeout across town.",
    help: "Three orders, 25 city blocks. Pick up the right bag, ride through traffic and deliver each order without a mistake to build a streak."
  },
  {
    i: 5, slug: 'charge-me', entry: 'battery', mode: 'battery', nextId: 0,
    name: "1% Battery", cat: 'Puzzle',
    desc: "One percent left. Eight charging challenges.",
    help: "Save your phone before it dies. Drag the cable through eight charging challenges."
  },
  {
    i: 8, slug: 'pocket-aquarium', entry: 'tank', mode: 'tank', nextId: 1,
    name: "Pocket Aquarium", cat: 'Simulation',
    desc: "Tend a living freshwater aquarium.",
    help: "Feed the fish and clean the tank. Tap a fish to give it a name, check its appetite and follow its growth."
  },
].map(game => ({...game, url: '/games/' + game.slug + '/'}))

export const byId = new Map(games.map(game => [game.i, game]))
export const categories = ['All', ...new Set(['Simulation', 'Puzzle', 'Quick Play', ...games.map(g => g.cat)])]
