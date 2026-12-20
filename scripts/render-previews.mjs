import { mkdir } from 'node:fs/promises';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia } from '@remotion/renderer';

const serveUrl = await bundle({ entryPoint: 'video/index.tsx' });
const browserExecutable = process.env.PREVIEW_CHROME || undefined;
const compositions = await getCompositions(serveUrl, { browserExecutable });
await mkdir('public/previews', { recursive: true });
for (const composition of compositions) {
  await renderMedia({
    composition, serveUrl, browserExecutable, codec: 'h264',
    outputLocation: 'public/previews/' + composition.id + '.mp4',
    concurrency: 2, crf: 23, muted: true,
  });
  console.log(composition.id + ' rendered');
}
