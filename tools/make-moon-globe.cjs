#!/usr/bin/env node
// NASA SVS #4720, CGI Moon Kit. See docs/lunar-texture.md for provenance.
// Usage: node make-moon-globe.cjs [input-directory] [output-file]
const { createHash } = require('node:crypto')
const { readFile } = require('node:fs/promises')
const { join } = require('node:path')
const sharp = require('sharp')

const width = 4096, height = width / 2
const input = process.argv[2] || '.'
const output = process.argv[3] || 'moon-globe.jpg'

async function verify(name, expected) {
  const source = await readFile(join(input, name))
  if (createHash('sha256').update(source).digest('hex') !== expected) {
    throw new Error('Unexpected SHA-256 for ' + name)
  }
  return sharp(source)
}

async function makeMap() {
  const lroc = await verify('lroc_color_16bit_srgb_4k.tif',
    '9731fa8af425b6c2f88f277ecca82bf8c603f3743894f64ed7b25c5bfefa22ff')
  const lola = await verify('ldem_16_uint.tif',
    '45a2b32d56e81ed30db07fead8abc842b249b6511219d9ca2c53f81bc2dc5d62')
  const grey = await lroc.greyscale().raw().toBuffer()
  const dem = await lola.pipelineColourspace('grey16').toColourspace('grey16')
    .resize(width, height, {kernel: 'lanczos3'})
    .raw({depth: 'ushort'}).toBuffer()
  if (grey.length !== width * height || dem.length !== 2 * width * height)
    throw new Error('Unexpected decoded dimensions')
  const grid = new Uint16Array(dem.buffer, dem.byteOffset, dem.length / 2)

  // Each sample is 0.5 m above radius 1,727,400 m. Offsets cancel in differences.
  // Rows run north to south. Cross either pole with a half-turn in longitude.
  const step = Math.PI * 1737400 / height
  const pack = slope => Math.max(0, Math.min(255, 128 + Math.round(256 * slope)))
  const rgb = Buffer.alloc(3 * width * height)
  for (let y = 0; y < height; y++) {
    // At higher latitudes span more columns for a similar surface baseline.
    const delta = 1 / Math.sin((y + 0.5) * Math.PI / height)
    const n = Math.floor(delta), f = delta - n
    const row = y * width
    for (let x = 0; x < width; x++) {
      const k = row + x
      const polar = row + (x + width / 2) % width
      const north = grid[y === 0 ? polar : k - width]
      const south = grid[y === height - 1 ? polar : k + width]
      const dx = (1 - f) * (grid[row + (x + n) % width] -
        grid[row + (width + x - n) % width]) +
        f * (grid[row + (x + n + 1) % width] -
        grid[row + (width + x - n - 1) % width])
      rgb[3 * k] = grey[k]
      rgb[3 * k + 1] = pack(dx / (4 * step))
      rgb[3 * k + 2] = pack((north - south) / (4 * step))
    }
  }
  return rgb
}

async function main() {
  const pixels = await makeMap()
  // Keep the three independent fields at full resolution, including chroma.
  const info = await sharp(pixels, {raw: {width, height, channels: 3}})
    .jpeg({quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4'})
    .toFile(output)
  const check = await sharp(output).raw().toBuffer()
  const mse = [0, 0, 0]
  for (let k = 0; k < pixels.length; k++)
    mse[k % 3] += (pixels[k] - check[k]) ** 2
  const rmse = mse.map(sum => Math.sqrt(sum / (width * height)))
  if (check.length !== pixels.length || rmse.some(error => error > 4))
    throw new Error('Texture failed the RGB precision check')
  const digest = createHash('sha256').update(await readFile(output)).digest('hex')
  console.log(output, info.size, 'bytes', digest, 'RGB RMSE', rmse)
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
