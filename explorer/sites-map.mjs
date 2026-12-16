// Equirectangular pixel areas: 0 E at left edge, north at top.
// Shading is illustrative relief, not a reconstruction of illumination.
const canvas = document.querySelector('#sites-map');
const status = document.querySelector('#map-status');
const width = 1440, height = 720;

export function mapPoint(latitude, longitude) {
  return [((longitude % 360 + 360) % 360) / 360 * width,
    (90 - latitude) / 180 * height];
}

async function loadMap() {
  const [terrainResponse, sitesResponse] = await Promise.all([
    fetch(new URL('../data/terrain/ldem_4.img', import.meta.url)),
    fetch(new URL('../data/sites/index.json', import.meta.url))
  ]);
  if (!terrainResponse.ok || !sitesResponse.ok) throw new Error('Local map data unavailable');
  const [buffer, sites] = await Promise.all([terrainResponse.arrayBuffer(), sitesResponse.json()]);
  if (buffer.byteLength !== width * height * 2) throw new Error('Unexpected terrain size');
  const view = new DataView(buffer);
  const elevation = (x, y) => view.getInt16(
    (Math.max(0, Math.min(height - 1, y)) * width + (x + width) % width) * 2, true) * 0.5;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(width, height);
  const step = 1737400 * Math.PI / 720;
  for (let y = 0; y < height; y++) {
    const eastStep = step * Math.max(0.05, Math.cos((90 - (y + 0.5) / 4) * Math.PI / 180));
    for (let x = 0; x < width; x++) {
      const dx = (elevation(x + 1, y) - elevation(x - 1, y)) / (2 * eastStep);
      const dy = (elevation(x, y + 1) - elevation(x, y - 1)) / (2 * step);
      const light = (1 - 4 * dx - 4 * dy) / Math.sqrt(1 + 16 * dx * dx + 16 * dy * dy);
      const gray = Math.max(25, Math.min(230, 120 + 65 * light + elevation(x, y) / 220));
      const i = (y * width + x) * 4;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = gray;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.font = '18px sans-serif';
  for (const site of sites) {
    const [x, y] = mapPoint(site.latitude_deg, site.longitude_east_deg);
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd45c';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#171717';
    ctx.stroke();
    const labelWidth = ctx.measureText(site.title).width;
    const labelX = Math.max(4, Math.min(x + 12, width - labelWidth - 4));
    ctx.lineWidth = 4;
    ctx.strokeText(site.title, labelX, y - 10);
    ctx.fillText(site.title, labelX, y - 10);
  }
  status.textContent = 'Illustrative shaded relief. Longitude increases eastward from 0° at the left edge to 360° at the right; north is up. Positions follow the cited sources.';
}

if (canvas && status) loadMap().catch(error => {
  status.textContent = `${error.message}. The site table remains available. Serve the repository over local HTTP to load the map.`;
});
