import { execFileSync } from 'node:child_process'
import { mkdir, readdir } from 'node:fs/promises'
import sharp from 'sharp'

const originals = await readdir('assets-raw')
const source = time => {
  const name = originals.find(file => file.includes('at ' + time + ' PM.'))
  if (!name) throw Error('Missing source capture at ' + time)
  return 'assets-raw/' + name
}
const out = 'public/media/'
await mkdir(out, {recursive:true})
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v','error','-y',...args], {maxBuffer: 5e6})
const sample = out + 'sample-call.mp4'
ffmpeg('-i', source('6.27.03'), '-map','0:v:0','-map','0:a:0','-map_metadata','-1',
  '-c:v','libx264','-preset','slow','-threads','4','-crf','24','-pix_fmt','yuv420p',
  '-c:a','copy','-movflags','+faststart',sample)
// Cut only the top strip with the baked-in AI chip. Keep the original pixel density.
const poster = ffmpeg('-ss','10.60','-i',sample,'-frames:v','1','-vf','crop=576:976:0:48',
  '-f','image2pipe','-vcodec','png','pipe:1')

async function variants(input, name, widths, crop) {
  for (const width of widths) {
    const img = sharp(input)
    if (crop) img.extract(crop)
    img.resize(width)
    await img.clone().webp({quality: 90, effort: 5}).toFile(out + name + '-' + width + '.webp')
    await img.avif({quality: 64, effort: 5}).toFile(out + name + '-' + width + '.avif')
  }
}
await variants(poster,'prashu-70',[360,576])
await variants(source('2.59.06'),'today',[180,358],{left:138,top:339,width:358,height:391})
await variants(source('6.28.37'),'inbox',[360,590],{left:0,top:106,width:590,height:382})
await variants(source('6.28.36'),'replay',[320,514],{left:38,top:378,width:514,height:300})
const icon = sharp('assets-raw/app-icon-dark-1024x1024.png')
await icon.clone().resize(180).png().toFile(out + 'app-icon.png')
await icon.resize(48).png().toFile(out + 'favicon.png')
