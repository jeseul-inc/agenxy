import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, unlinkSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const env = parseEnv(readFileSync('../../.env', 'utf8'));
mkdirSync('illustrated/art', {recursive:true});
const scenes = JSON.parse(readFileSync('illustrated/cuts.json', 'utf8')).map(([id,...shots]) => ({id,shots}));
const selected = process.argv.slice(2).find(arg => !arg.startsWith('--'));
const refresh = process.argv.includes('--refresh');
if (selected && !scenes.some(s => s.id === selected)) throw Error('Unknown scene');
for (const scene of scenes.filter(s => !selected || selected === s.id)) {
  if (!refresh && ['jpg','png','webp'].some(ext => existsSync('illustrated/art/'+scene.id+'.'+ext))) continue;
  const base = (env.BIZROUTER_BASE_URL || 'https://bizrouter.ai/api/v1').replace(/\/$/, '');
  const response = await fetch(base + '/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.BIZROUTER_API_KEY, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(90000),
    body: JSON.stringify({
      model: 'google/gemini-3.1-flash-image',
      messages: [{ role: 'user', content: [
        {type:'text',text:'Create a landscape 16:9 film contact print composed of EXACTLY FOUR equal 16:9 landscape paintings in a perfectly regular 2x2 grid, touching edge to edge, with center seams at exactly 50%, no gutters borders letters words typography. Four DIFFERENT newly drawn full-bleed movie shots, each including its own environment character and light as one integrated ink-and-mineral-pigment painting on textured paper. Solemn East Asian ink folktale, atmospheric chiaroscuro, gestural drybrush, deep indigo cavern shadows, amber lamps, peach dawn only outdoors. The reference is the flat 2D penguin design: retain its proportions, oversized round black eyes, low magenta cheeks, cream diamond beak and heart-shaped cream front, short flippers, black feet. Every penguin shares the design, each has an individual gesture and gaze. Hero carries a small coil of natural rope when climbing. No scarf. No 3D shading. Top left: '+scene.shots[0]+'. Top right: '+scene.shots[1]+'. Bottom left: '+scene.shots[2]+'. Bottom right: '+scene.shots[3]},
        {type:'image_url', image_url:{url:'data:image/png;base64,'+readFileSync('illustrated/model.png').toString('base64')}}
      ] }]
    })
  });
  if (!response.ok) { console.error('BizRouter HTTP ' + response.status); process.exit(1); }
  const msg = (await response.json()).choices?.[0]?.message;
  const parts = Array.isArray(msg?.content) ? msg.content : [];
  const url = msg?.images?.[0]?.image_url?.url ?? parts.map(part => part.image_url?.url ?? part.url ?? (part.inline_data?.data && 'data:' + part.inline_data.mime_type + ';base64,' + part.inline_data.data)).find(Boolean) ?? (typeof msg?.content === 'string' && msg.content.match(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/)?.[0]);
  if (!url) { console.error('BizRouter returned no image'); process.exit(1); }
  let bytes;
  if (url.startsWith('data:')) bytes = Buffer.from(url.split(',')[1], 'base64');
  else {
    const asset = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!asset.ok) { console.error('Image download HTTP ' + asset.status); process.exit(1); }
    bytes = Buffer.from(await asset.arrayBuffer());
  }
  let extension;
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) extension = 'png';
  else if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) extension = 'jpg';
  else if (bytes.toString('ascii', 8, 12) === 'WEBP') extension = 'webp';
  else { console.error('Unrecognized image format'); process.exit(1); }
  const destination = 'illustrated/art/' + scene.id + '.' + extension;
  const temporary = destination + '.' + process.pid + '.partial';
  writeFileSync(temporary, bytes);
  renameSync(temporary, destination);
  for (const ext of ['jpg', 'png', 'webp'].filter(ext => ext !== extension)) {
    const obsolete = 'illustrated/art/' + scene.id + '.' + ext;
    if (existsSync(obsolete)) unlinkSync(obsolete);
  }
  console.log('Saved background (' + extension + ', ' + bytes.length + ' bytes)');
}
