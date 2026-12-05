// Builds the PNG favicons and favicon.ico from the mark in src/favicons/favicon.svg.
// Run with `npm run favicons` after changing the mark.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';

const dir = 'src/favicons/';
const d = readFileSync(dir + 'favicon.svg', 'utf8').match(/<path d="([^"]+)"/)[1];
const ink = '#202a24';
const page = '#f8f4ed';

// The mark is 66 × 66. Small icons give it a little space; large icons sit it on the page colour
// with room for the rounded masks that phones apply.
const art = (box, background) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="100%" height="100%">` +
	(background ? `<rect x="-100" y="-100" width="300" height="300" fill="${background}"/>` : '') +
	`<path fill="${ink}" d="${d}"/></svg>`;
const small = art('-5 -5 76 76');
const large = art('-22 -22 110 110', page);

const icons = [
	['favicon-16x16.png', 16, small],
	['favicon-32x32.png', 32, small],
	['apple-touch-icon.png', 180, large],
	['android-chrome-192x192.png', 192, large],
	['android-chrome-512x512.png', 512, large],
];

const browser = await chromium.launch();
for (const [name, size, svg] of icons) {
	const tab = await browser.newPage({ viewport: { width: size, height: size } });
	await tab.setContent(`<body style="margin:0;width:${size}px;height:${size}px">${svg}</body>`);
	await tab.screenshot({ path: dir + name, omitBackground: true });
	await tab.close();
}
await browser.close();

// favicon.ico holds the 16 and 32 pixel PNGs
const sizes = [16, 32];
const pngs = sizes.map((s) => readFileSync(`${dir}favicon-${s}x${s}.png`));
const header = Buffer.alloc(6);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const entries = pngs.map((png, i) => {
	const entry = Buffer.alloc(16);
	entry[0] = entry[1] = sizes[i];
	entry.writeUInt16LE(1, 4);
	entry.writeUInt16LE(32, 6);
	entry.writeUInt32LE(png.length, 8);
	entry.writeUInt32LE(offset, 12);
	offset += png.length;
	return entry;
});
writeFileSync(dir + 'favicon.ico', Buffer.concat([header, ...entries, ...pngs]));
console.log('Favicons written to ' + dir);
