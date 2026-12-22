import sharp from 'sharp'
import { readdir } from 'node:fs/promises'
const [folder, size, match = '', cols = '4', width = '360', output = 'tmp/sheet.jpg'] =
  process.argv.slice(2)
const files = (await readdir(folder))
  .filter((f) => f.startsWith(size + '-') && f.endsWith('.jpg') && new RegExp(match).test(f))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
const w = Number(width),
  h = Math.round((w * size.split('x')[1]) / size.split('x')[0])
const tiles = await Promise.all(
  files.map(async (f, i) => ({
    input: await sharp(folder + '/' + f)
      .resize(w, h)
      .toBuffer(),
    left: (i % cols) * w,
    top: Math.floor(i / cols) * h,
  })),
)
console.log(files.length)
if (tiles.length)
  await sharp({
    create: {
      width: w * Number(cols),
      height: h * Math.ceil(files.length / cols),
      channels: 3,
      background: '#191919',
    },
  })
    .composite(tiles)
    .jpeg({ quality: 89 })
    .toFile(output)
