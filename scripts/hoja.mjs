// Hoja de cuadros: node scripts/hoja.mjs <Id> <carpeta> <cuadro> [cuadro...] (render rápido a 0.4x para revisar coherencia).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const [,, id, out, ...frames] = process.argv;
const root = process.cwd();
const serveUrl = await bundle({entryPoint: path.join(root,'src/index.ts'), rspack: true});
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions:{gl:'swangle'}});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: Number(f), output: `${out}/f${String(f).padStart(4,'0')}.png`, puppeteerInstance: browser, chromiumOptions:{gl:'swangle'}, timeoutInMilliseconds: 180000, scale: 0.4});
  console.log('ok', f);
}
await browser.close({silent:true});
