'use strict';
/* Renders build-assets/icon.svg to the PNG files of the program (Chromium via Playwright). Only needed after changes to the icon. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const root = path.join(__dirname, '..');
  const svgBig = fs.readFileSync(path.join(root, 'build-assets', 'icon.svg'), 'utf8');
  const svgSmall = fs.readFileSync(path.join(root, 'build-assets', 'icon-small.svg'), 'utf8');
  const outDir = path.join(root, 'build-assets', 'icons'); // hicolor sizes for the packages
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const render = async (s, file) => {
    const svg = s <= 24 ? svgSmall : svgBig; // simplified artwork for tiny sizes
    await page.setViewportSize({ width: s, height: s });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body></html>`);
    await page.screenshot({ path: file, omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } });
  };
  for (const s of [16, 24, 32, 48, 64, 128, 256, 512]) await render(s, path.join(outDir, `${s}x${s}.png`));
  await render(384, path.join(root, 'docs', 'icon.png'));
  await browser.close();
  fs.copyFileSync(path.join(outDir, '512x512.png'), path.join(root, 'resources', 'icon.png'));
  fs.copyFileSync(path.join(outDir, '32x32.png'), path.join(root, 'resources', 'tray.png'));
  console.log('icons written');
})();
