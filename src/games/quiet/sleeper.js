// The bed and pillow stay in place. The blanket, shoulders and face have
// separate pivots so breathing, rolling over and sitting up can overlap.
const ink = '#1d1c3a'
const tau = Math.PI * 2
const shapes = new Map()
function path(c, d, fill, stroke, width = 3) {
  if (!shapes.has(d)) shapes.set(d, new Path2D(d))
  const p = shapes.get(d)
  if (fill) { c.fillStyle = fill; c.fill(p) }
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p) }
}
function ellipse(c, x, y, rx, ry, fill, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, tau)
  c.fillStyle = fill
  c.fill()
}
function tone(c, x, y, u, v, ...colors) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function frame(c) {
  const wood = tone(c, 30, 66, 98, 315, '#edac71', '#ac5b50', '#582f49', '#352441')
  const side = tone(c, 38, 315, 700, 383, '#ab5946', '#6e3740', '#412740')
  // Carved rails with turned posts and separate feet.
  path(c, 'M55 88 Q60 59 86 54 L115 48 Q134 45 133 69 L130 335 H55Z', wood, ink, 5)
  path(c, 'M77 85 Q78 65 100 63 L124 60 L123 284 H77Z', '#5c3247')
  path(c, 'M75 80 Q75 65 100 61 L122 58', null, '#ffce84', 4)
  path(c, 'M28 105 Q25 87 39 81 L61 80 Q76 80 77 98 L77 392 L38 396 Q31 395 30 385Z', wood, ink, 5)
  path(c, 'M35 101 Q35 89 44 88 H59 M36 118 L38 311', null, '#ffcf87', 5)
  path(c, 'M61 84 L71 91 L72 385 L62 387Z', '#40233787')
  path(c, 'M29 109 Q47 111 76 105 L76 121 L30 124Z', '#5d3145', ink, 2)
  path(c, 'M31 111 L64 109', null, '#ffd38b', 2.5)
  path(c, 'M696 342 L752 339 L749 389 Q748 394 741 394 L700 393Z', '#432842', ink, 5)
  path(c, 'M712 368 L710 389 M39 378 L39 387', null, '#915052', 4)
  // Mattress.
  path(c, 'M69 287 Q68 261 108 255 L698 249 Q751 249 753 273 L760 340 L69 345Z',
    tone(c, 211, 249, 212, 353, '#f6d4bf', '#aba6c3', '#6b6192'), ink, 5)
  path(c, 'M73 291 Q75 306 92 308 L432 308 L428 336 H71Z', '#58497450')
  path(c, 'M74 308 L348 307 M75 331 L373 331', null, '#dcc6cc', 2)
  path(c, 'M53 342 L754 333 L760 361 Q759 373 745 373 L55 379 Q48 379 48 369Z', side, ink, 5)
  path(c, 'M54 345 L747 338 L748 345 L52 353Z', '#df896055')
  path(c, 'M55 346 L264 344', null, '#ffca8f', 3)
  for (const x of [77, 211, 722]) {
    ellipse(c, x, 360, 4, 4, '#361e37')
    ellipse(c, x, 359, 2.6, 2.6, '#b06d62')
  }
  // A tufted pillow catching the light from the nightstand.
  ellipse(c, 240, 293, 154, 17, '#4232587a')
  path(c, 'M102 259 Q77 219 91 184 Q78 154 113 165 Q158 129 245 146 Q337 159 358 229 L386 289 Q337 299 276 291 Q204 308 132 294 Q81 310 102 259Z',
    tone(c, 141, 158, 245, 307, '#ffefcf', '#fdd3b2', '#dcc3ca', '#8786b1'), ink, 4)
  path(c, 'M95 180 Q86 167 108 173 Q139 147 190 150 M102 190 Q92 213 100 239', null, '#fff4cc', 5)
  path(c, 'M109 195 C135 228 174 247 189 242 Q170 221 158 184 Q137 121 292 203 L364 280 Q330 297 270 287 Q214 302 137 288 L112 296 Q136 270 161 267 Q123 244 109 195Z', '#835f905c')
  path(c, 'M97 180 Q119 187 123 204 M104 277 Q111 269 146 270 M160 278 Q186 282 206 279', null, '#b77d84', 3.5)
  path(c, 'M103 263 L111 268 Q163 298 253 281', null, '#ffdebc', 2)
}
const frames = new WeakMap()
function bedding(c) {
  if (!frames.has(c)) {
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 800
    const ctx = canvas.getContext('2d')
    ctx.scale(2, 2)
    ctx.lineJoin = ctx.lineCap = 'round'
    frame(ctx)
    frames.set(c, canvas)
  }
  c.drawImage(frames.get(c), 0, 0, 800, 400)
}
function quilt(c, rise, roll) {
  // Scale about the lower edge, which is tucked under the mattress.
  c.save()
  c.translate(0, 363)
  c.scale(1, 1 + rise / 204)
  c.translate(0, -363)
  const main = 'M322 244 Q342 192 400 173 Q443 151 492 175 Q513 183 541 171 Q577 153 610 177 Q635 193 666 188 Q708 181 724 212 Q750 233 752 277 L765 340 Q772 375 729 367 Q705 372 674 362 Q641 357 604 368 Q553 381 502 365 Q463 354 426 365 Q371 380 339 351 Q331 300 322 244Z'
  path(c, main, tone(c, 426, 159, 439, 366, '#9fedda', '#55babc', '#307e9d', '#24537d', '#183865'), ink, 5)
  path(c, 'M356 207 Q398 158 439 165 Q485 165 497 181 Q467 173 443 199 Q403 231 356 230Z', '#d7ffdf48')
  path(c, 'M479 187 Q512 195 554 172 Q586 157 609 182 Q587 170 557 192 Q507 226 479 187Z', '#c1fff354')
  path(c, 'M619 184 Q647 203 679 193 Q708 189 718 210 Q687 203 676 213 Q646 216 619 184Z', '#b4fcef77')
  path(c, 'M336 263 C430 243 391 228 480 233 Q547 247 609 223 Q629 243 711 231 Q754 230 754 283 Q729 244 678 255 Q630 262 610 243 Q550 272 500 258 Q431 277 375 289Z', '#1860817d')
  path(c, 'M359 308 Q390 280 420 265 Q402 292 406 328 L399 362 Q357 368 340 345Z M446 356 Q468 324 472 282 Q480 343 516 365Z M548 365 Q579 342 587 288 Q605 350 625 358Z M676 360 Q700 330 691 270 Q720 308 739 363Z', '#142b5580')
  path(c, 'M511 261 Q500 291 518 339 Q482 306 493 277Z M646 271 Q635 291 653 324 Q659 285 646 271Z M737 283 L746 326 Q713 300 737 283Z', '#74dae632')
  path(c, 'M411 341 Q454 333 510 350 Q557 364 605 352 Q647 341 677 347 Q715 358 757 351', null, '#65bfcb76', 3)
  c.setLineDash([5, 6])
  path(c, 'M416 346 Q463 341 502 354 Q553 370 603 357 Q647 345 676 352 Q717 361 754 356', null, '#72c9d685', 1.8)
  c.setLineDash([])
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 6; j++) {
      const x = 442 + 50 * j + (i % 2) * 16
      const y = 204 + i * 57 + 6 * Math.sin(j * 2 + i)
      c.save()
      c.translate(x, y)
      c.rotate(Math.sin(x + i) * .58)
      c.scale(.84 + .15 * Math.cos(y), i === 0 ? .65 : .92)
      path(c, 'M0 -13 Q3 -4 11 -4 L7 3 L8 11 L0 8 L-8 11 L-6 3 L-12 -4 Q-3 -4 0 -13Z', i === 2 ? '#81c9cc85' : '#efffceac')
      ellipse(c, 17, 14, 2.4, 2.4, '#eaffccac')
      c.restore()
    }
  }
  // Overturned edge.
  c.translate(roll * 6, 0)
  path(c, 'M375 178 Q413 161 423 180 Q434 203 416 235 Q403 263 420 313 Q431 355 411 366 Q372 388 329 356 Q319 348 320 326 Q327 289 315 267 Q304 241 327 214Z',
    tone(c, 338, 170, 419, 360, '#f2efb6', '#8fdbbf', '#4598ac', '#214774'), ink, 4)
  path(c, 'M402 180 Q414 189 396 222 Q383 246 396 300 Q410 352 392 363 M321 334 Q339 355 375 346', null, '#baffd488', 3)
  path(c, 'M324 292 Q337 310 382 280 Q349 315 388 344 Q369 337 330 344 Q316 332 324 292Z', '#1249748a')
  path(c, 'M331 271 Q363 291 397 257 M348 328 Q359 335 370 333', null, '#174d73', 3)
  c.restore()
}

function shoulder(c, awake) {
  c.save()
  c.translate(0, 286)
  c.scale(1, 1 + .83 * awake)
  c.translate(0, -286)
  path(c, 'M245 280 Q236 236 306 222 Q336 194 398 201 Q431 201 445 259 L423 279Z',
    tone(c, 289, 203, 306, 282, '#ffcd78', '#ed9258', '#ac4d4c'), ink, 4)
  path(c, 'M283 235 Q296 272 329 273 L397 222 L375 202Z', '#93424a')
  path(c, 'M268 266 Q263 276 282 279 M301 280 L322 256', null, '#ffcf78', 3)
  c.restore()
  if (awake > 0) {
    c.save()
    c.translate(272, 269)
    c.scale(awake, awake)
    path(c, 'M-64 8 Q-66 -5 -54 -11 Q-39 -18 -21 -15 L8 -27 Q20 -22 27 -11 Q16 9 -13 15 L-46 15 Q-61 16 -64 8Z',
      tone(c, -16, -11, -17, 14, '#ffbd78', '#e48768'), ink, 4)
    path(c, 'M-54 13 L-54 4 M-42 14 L-42 2 M-29 14 L-29 6', null, '#b85550', 3)
    path(c, 'M-14 -20 L13 -36 Q38 -27 32 -6 L4 7 Q-10 0 -14 -20Z',
      tone(c, -4, -17, 17, 7, '#fad57e', '#e37f50', '#a94249'), ink, 4)
    path(c, 'M-4 -23 Q1 -9 11 0', null, '#ffda8d', 3)
    c.restore()
  }
}

function grip(c, awake, turn) {
  c.save()
  c.translate(385 + 19 * awake + turn * 5, 208 - 33 * awake + turn * 7)
  c.rotate(.13 - awake * .2)
  ellipse(c, 4, 21, 39, 20, '#30234b55')
  path(c, 'M-40 3 Q-42 -27 -14 -29 Q26 -31 39 -16 Q54 3 41 15 Q33 21 27 16 Q26 28 14 26 Q8 25 6 22 Q-2 35 -16 24 Q-20 31 -29 25 Q-42 21 -40 3Z',
    tone(c, 7, -31, 10, 28, '#ffe1a2', '#ffb277', '#d8715e'), ink, 4)
  path(c, 'M26 18 Q29 11 25 1 M5 22 Q8 15 6 2 M-16 24 Q-20 17 -16 3', null, '#984949', 3)
  path(c, 'M-17 -22 Q-2 -26 14 -21 M25 -16 L32 -11', null, '#ffe2a3', 4)
  c.restore()
}

function eye(c, side, lift, worry, awake) {
  c.save()
  c.translate(side * 37, -1)
  c.scale(side, 1)
  // The nearer eye cracks open first. The pupils track the source of noise.
  const open = Math.min(1, lift * (side < 0 ? 1 : .53) + awake)
  c.save()
  c.translate(0, -27 + 4 * worry - 6 * awake)
  c.rotate(.15 - .38 * worry - .28 * awake)
  path(c, 'M-19 -1 Q-6 -10 14 -4 Q19 0 15 2 Q0 0 -12 5 Q-19 7 -19 -1Z', '#442337')
  c.restore()
  if (open > .015) {
    c.save()
    c.scale(1, open)
    ellipse(c, 0, 0, 24, 29, '#713b41')
    ellipse(c, 0, 0, 22, 26, '#ffeed3')
    ellipse(c, 2, 2, 20, 23, '#fffde7')
    ellipse(c, -4, 8 + awake, 8, 11, '#48243c')
    ellipse(c, -5, 9 + awake, 5, 8, '#211832')
    ellipse(c, -7, 5 + awake, 2.5, 3, '#fff5bd')
    c.restore()
  }
  c.save()
  c.translate(0, -22 * open)
  c.scale(1, 1 - open * 2.4)
  path(c, 'M-19 2 Q-4 13 17 0', null, '#372037', 5)
  c.restore()
  if (awake > .2 || worry > .54) {
    c.globalAlpha = Math.min(1, awake + worry * .55)
    c.translate(0, open * 26)
    path(c, 'M-10 4 Q5 10 15 2', null, '#ad5750', 2.5)
  }
  c.restore()
}

function hair(c) {
  path(c, 'M-91 7 Q-107 -21 -95 -40 Q-116 -57 -103 -81 Q-92 -69 -75 -74 Q-72 -94 -50 -99 Q-25 -110 -1 -97 Q15 -114 38 -98 Q51 -90 54 -76 Q80 -83 84 -57 Q104 -40 94 -24 Q108 -13 90 4 L78 9 Q66 -15 71 -37 Q50 -28 28 -44 Q20 -30 0 -35 Q-12 -39 -11 -53 Q-32 -28 -56 -36 Q-44 -43 -47 -54 Q-63 -37 -74 -36 L-77 -1Z',
    tone(c, -38, -106, 13, -18, '#4e4265', '#352e52', '#211f3f'), '#1b1932', 5)
  path(c, 'M-98 -68 Q-69 -55 -60 -87 Q-42 -104 -18 -96 Q-43 -93 -52 -74 Q-59 -58 -86 -56Z M-1 -89 Q25 -113 44 -82 Q26 -95 12 -83Z M60 -72 Q80 -69 80 -48 L73 -56Z',
    tone(c, -92, -90, 54, -59, '#e99d65', '#93708a', '#6a6996'))
  path(c, 'M-94 -45 Q-101 -28 -91 -15 M-46 -78 Q-34 -91 -23 -88 M85 -49 Q99 -38 92 -26', null, '#a67778', 3)
  path(c, 'M-37 -64 Q-22 -41 -1 -74 M25 -78 Q47 -79 43 -56 M83 -29 Q90 -27 87 -16', null, '#251f40', 4)
}

function face(c, pose) {
  const {t, turn, snore, awake, breath, alert, blink} = pose
  const startle = Math.max(turn, alert)
  const tilt = -.36 + awake * .33 + .24 * turn + Math.sin(t * 2.6) * .012
  const x = 260 + awake * 58 + turn * 13
  const y = 193 - 69 * awake - turn * 14 * (1 - awake) - breath * 3
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.translate(0, 6)
  // Ears and a hint of hair at the nape.
  ellipse(c, -5, 2, 92, 77, ink)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    ellipse(c, 86, 8, 21, 25, ink)
    ellipse(c, 86, 8, 17, 21, side < 0 ? '#ffbd78' : '#db725c')
    path(c, 'M89 18 Q82 12 90 8 Q96 6 91 1 Q86 -3 82 0', null, '#ae5150', 4)
    c.restore()
  }
  const contour = 'M-82 -14 Q-84 -81 -6 -82 Q73 -84 79 -16 Q81 4 85 15 Q96 48 62 67 Q38 88 4 89 Q-37 90 -67 66 Q-92 47 -86 16 Q-81 2 -82 -14Z'
  path(c, contour, tone(c, -82, -37, 74, 48, '#ffedaa', '#ffc280', '#fa9c6a', '#d67565'), ink, 5)
  path(c, 'M-82 17 Q-80 41 -53 58 Q-12 82 42 65 Q70 58 83 33 Q78 61 49 70 Q10 99 -35 78 Q-86 62 -82 17Z', '#8d405360')
  path(c, 'M-82 32 Q-83 47 -61 61 M-80 0 Q-84 11 -83 22', null, '#ffd690', 4)
  // Bangs casting a soft shadow on the forehead.
  path(c, 'M-75 -41 L-73 -3 Q-61 -7 -61 -28 Q-31 -17 -16 -40 Q-7 -13 32 -32 Q50 -18 73 -27 L76 -3 Q81 -40 59 -52 L-30 -64Z', '#a8424866')
  hair(c)
  if (alert > .4) {
    c.save()
    c.translate(-71, -14 + Math.sin(t * 6) * 2)
    const size = Math.min(1, (alert - .4) * 2)
    c.scale(size, size)
    path(c, 'M0 -11 Q-14 8 -1 9 Q12 8 0 -11Z', '#9ee4ec', '#28314c', 2.2)
    ellipse(c, -2, 2, 1.6, 2.2, '#fefff5')
    c.restore()
  }
  c.translate(turn * 5, -turn * 4)
  for (const side of [-1, 1]) {
    ellipse(c, side * 59, 25, 20, 12, '#ef596370')
    for (let j = 0; j < 3; j++) ellipse(c, side * (48 + j * 9), 22 + (j % 2) * 5, 2, 2, '#ab4e4f8f')
    eye(c, side, blink, startle, awake)
  }
  // Button nose.
  ellipse(c, -1, 21, 13, 6, '#c3685045')
  path(c, 'M-6 5 Q-22 15 -9 19 Q6 24 11 14', '#e48362', '#934447', 3.5)
  path(c, 'M-7 10 L-3 9', null, '#ffd38f', 4)
  c.save()
  c.translate(0, 46 + snore * 2)
  const yawn = 1 - Math.min(1, startle * 1.6)
  if (awake > .3) {
    c.scale(.8 + awake * .23, .65 + awake * .38)
    path(c, 'M-31 6 Q-28 -11 -12 -11 L16 -11 Q30 -12 34 7 Q28 15 17 12 Q-9 8 -21 14 Q-33 15 -31 6Z', '#fff2d4', '#5a2939', 4)
    path(c, 'M-28 3 Q4 -1 32 2 M-10 -9 V1 M11 -10 V1 M0 1 V9 M23 2 L25 10 M-20 2 V13', null, '#c38e7d', 2)
  } else if (startle > .49 || turn > .15) {
    c.rotate(.15 * Math.sin(t * 18))
    path(c, 'M-21 5 Q-14 -6 -3 -2 Q9 3 19 -3', null, '#54253b', 5)
  } else {
    const r = .6 + .2 * breath + .25 * snore
    c.scale(r, Math.max(.15, r * yawn + .24 * snore))
    ellipse(c, 0, 0, 18, 17, '#963b40')
    ellipse(c, 0, -1, 15, 14, '#522036')
    ellipse(c, -2, 6, 10, 5, '#ff7e76')
    path(c, 'M-7 -12 Q-9 -5 -2 -6 H4 Q8 -6 9 -12 Q2 -16 -7 -12Z', '#ffefc7')
  }
  c.restore()
  for (let i = -2; i <= 2; i++) {
    ellipse(c, 12 * i, 74 - 2 * i * i, 1.35, 2.4, '#9a484c88', i * .19)
  }
  c.restore()
}

function snoring(c, t, amount) {
  c.save()
  c.globalAlpha = Math.min(1, amount)
  for (let i = 0; i < 3; i++) {
    const cycle = (t * .46 + i / 3) % 1
    c.save()
    c.globalAlpha *= Math.sin(cycle * Math.PI) ** .55
    c.translate(154 - cycle * 52, 141 - 113 * cycle)
    c.rotate(-.36 + Math.sin(cycle * tau) * .28)
    c.scale(.55 + cycle * .67, .55 + cycle * .67)
    const z = 'M-10 -10 H10 L-10 10 H10'
    path(c, z, null, '#23305b', 10)
    path(c, z, null, '#e2ffff', 5)
    c.restore()
  }
  c.restore()
}

function shock(c, t, awake) {
  c.save()
  c.globalAlpha = awake
  c.translate(451, 68 + Math.sin(t * 9) * 4)
  c.rotate(.32)
  c.scale(.5 + awake * .5, .5 + awake * .5)
  path(c, 'M-5 -36 L10 -39 L5 -8 L-3 -6Z M-5 1 H4 L5 11 H-5Z M17 -10 L30 -33 L42 -23 L24 -6Z M11 2 L18 -2 L23 7 L15 11Z', '#ffcc55', ink, 4)
  c.restore()
}

export function drawSleeper(c, pose) {
  const {t, awake, breath, snore, alert, turn} = pose
  c.save()
  c.lineJoin = c.lineCap = 'round'
  bedding(c)
  const roll = Math.sin((pose.turnTime || 0)*Math.PI/1.4)**2 * (1-awake)
  const rise = breath * 10 + 13 * turn + 25 * awake + roll*24
  shoulder(c, awake+.17*roll)
  quilt(c, rise, turn)
  grip(c, awake, turn)
  c.save()
  c.translate(270,210)
  c.rotate(roll*.31)
  c.translate(-270+roll*19,-210-roll*6)
  face(c, pose)
  c.restore()
  if (awake > .1) shock(c, t, awake)
  else if (pose.peek>0) {
    c.save()
    c.globalAlpha = Math.min(1,pose.peek*4,(1.55-pose.peek)*6)
    c.translate(475,79)
    path(c,'M-66 -34 H61 Q92 -34 92 -5 V6 Q92 34 61 34 H-31 L-77 55 L-63 34 Q-94 34 -94 8 V-6 Q-94 -34 -66 -34Z','#fff1c9',ink,5)
    c.fillStyle=ink;c.font='900 35px N,sans-serif';c.textAlign='center'
    c.fillText(pose.peek>.55?'Huh…?':'Mmm…',0,11)
    c.restore()
  }
  else if (alert < .35 && turn < .18 && snore > .01) snoring(c, t, snore * 1.55)
  c.restore()
}
