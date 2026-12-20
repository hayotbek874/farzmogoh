import { readdirSync } from 'node:fs';
const root = new URL('../',import.meta.url);
function filesIn(folder) {
  return readdirSync(new URL(folder+'/',root),{withFileTypes:true})
    .filter(entry=>entry.isFile() && /\.(?:js|css|txt|svg|png|ttf|traineddata|wasm)$/.test(entry.name))
    .map(entry=>folder+'/'+entry.name);
}
export const files = [
  'index.html','kassa.html','manifest.webmanifest','sw.js',
  ...filesIn('src'), ...filesIn('assets'), ...filesIn('assets/ocr')
];
