// Stable atlas indices also identify each discovery in the local collection.
export const items = [
  ['Maple leaf', 'leaf', 158, 161, 307],
  ['Sun doodle', 'paper', 468, 172, 286],
  ['Paper crane', 'paper', 782, 161, 310],
  ['Toast', 'bread', 1090, 169, 302],
  ['Oak leaf', 'leaf', 158, 473, 307],
  ['Cardboard', 'paper', 462, 477, 295],
  ['Gingham', 'cloth', 781, 473, 302],
  ['Wood slice', 'wood', 1093, 473, 304],
  ['Marshmallow', 'sweet', 155, 782, 303],
  ['Airmail', 'paper', 466, 780, 306],
  ['Cork mat', 'cork', 780, 780, 300],
  ['Cookie', 'bread', 1090, 782, 304],
  ['Ginkgo leaf', 'leaf', 157, 1091, 309],
  ['Wax star', 'wax', 468, 1085, 307],
  ['Denim', 'cloth', 780, 1090, 304],
  ['Wood heart', 'wood', 1091, 1096, 300],
].map(([name, material, x, y, size]) => ({name, material, x, y, size}))

export function paintSprite(ctx, atlas, index, maple) {
  const {x, y, size} = items[index]
  const side = ctx.canvas.width
  const d = side * .94
  ctx.clearRect(0, 0, side, side)
  if (index === 0 && maple) ctx.drawImage(maple, (side-d)/2, (side-d)/2, d, d)
  else ctx.drawImage(atlas, x - size/2, y - size/2, size, size, (side-d)/2, (side-d)/2, d, d)
  // Drop stray translucent pixels outside the cutout. Leave a soft edge.
  const image = ctx.getImageData(0, 0, side, side)
  for (let i = 3; i < image.data.length; i += 4) {
    image.data[i] = (image.data[i] - 43) * 255 / 212
  }
  ctx.putImageData(image, 0, 0)
  return image
}
