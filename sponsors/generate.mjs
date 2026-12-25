import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.join(currentDirectory, 'sponsors.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function collectActiveEntries(tierName) {
  const entries = Array.isArray(manifest[tierName]) ? manifest[tierName] : [];
  return entries.filter((entry) => entry && entry.active === true && entry.name);
}

function renderBannerSvg(themeMode) {
  const isDark = themeMode === 'dark';
  const background = isDark ? '#111114' : '#ffffff';
  const borderColor = isDark ? '#2d2d35' : '#d4d4d8';
  const primaryText = isDark ? '#f4f4f5' : '#0d0d0d';
  const secondaryText = isDark ? '#a1a1aa' : '#52525b';
  const chipBackground = isDark ? '#1b1b20' : '#f4f4f5';
  const chipBorder = isDark ? '#3f3f46' : '#d4d4d8';
  const buttonFill = isDark ? '#f4f4f5' : '#0d0d0d';
  const buttonText = isDark ? '#111114' : '#ffffff';

  const diamondEntries = collectActiveEntries('diamond');
  const goldEntries = collectActiveEntries('gold');
  const silverEntries = collectActiveEntries('silver');
  const bronzeEntries = collectActiveEntries('bronze');
  const allActive = [...diamondEntries, ...goldEntries, ...silverEntries, ...bronzeEntries];

  if (allActive.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="120" viewBox="0 0 840 120" role="img" aria-label="Sponsor the CodePawl open-source ecosystem">
  <rect x="0.75" y="0.75" width="838.5" height="118.5" rx="12" fill="${background}" stroke="${borderColor}" stroke-width="1.5" stroke-dasharray="6 5"/>
  <text x="32" y="50" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="18" font-weight="600" fill="${primaryText}">Sponsor the CodePawl ecosystem</text>
  <text x="32" y="77" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" fill="${secondaryText}">GitHub (2,040+ stars), Hugging Face (786k+ dl/mo), and web benchmarks from $100/mo</text>
  <rect x="614" y="39" width="194" height="42" rx="21" fill="${buttonFill}"/>
  <text x="711" y="65" text-anchor="middle" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13.5" font-weight="600" fill="${buttonText}">View sponsor deck</text>
</svg>
`;
  }

  const rowHeight = 44;
  const headerHeight = 44;
  const paddingBottom = 20;
  const totalHeight = Math.max(120, headerHeight + Math.ceil(allActive.length / 4) * rowHeight + paddingBottom);

  const badgeMarkup = allActive.map((entry, index) => {
    const columnIndex = index % 4;
    const rowIndex = Math.floor(index / 4);
    const xPosition = 28 + columnIndex * 198;
    const yPosition = headerHeight + rowIndex * rowHeight;
    return `  <rect x="${xPosition}" y="${yPosition}" width="186" height="34" rx="8" fill="${chipBackground}" stroke="${chipBorder}" stroke-width="1"/>
  <text x="${xPosition + 93}" y="${yPosition + 22}" text-anchor="middle" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13" font-weight="600" fill="${primaryText}">${escapeXml(entry.name)}</text>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="${totalHeight}" viewBox="0 0 840 ${totalHeight}" role="img" aria-label="CodePawl Ecosystem Sponsors">
  <rect x="0.75" y="0.75" width="838.5" height="${totalHeight - 1.5}" rx="12" fill="${background}" stroke="${borderColor}" stroke-width="1.5"/>
  <text x="28" y="30" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13" font-weight="600" fill="${secondaryText}">SUPPORTED BY</text>
${badgeMarkup}
</svg>
`;
}

const lightSvg = renderBannerSvg('light');
const darkSvg = renderBannerSvg('dark');

fs.writeFileSync(path.join(currentDirectory, 'ecosystem-sponsors.svg'), lightSvg, 'utf8');
fs.writeFileSync(path.join(currentDirectory, 'ecosystem-sponsors-dark.svg'), darkSvg, 'utf8');
console.log('Generated ecosystem-sponsors.svg and ecosystem-sponsors-dark.svg');
