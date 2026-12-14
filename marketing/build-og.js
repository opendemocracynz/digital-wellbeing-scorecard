// marketing/build-og.js
//
// Builds the image social media shows when someone shares a link to the site (Open Graph):
//   node marketing/build-og.js
// Same design as the carousel intro card (ad-b-card-1), laid out at 1200x630 so it is not cropped.
// Output: public/images/og-card.png, referenced by the og:image tag in public/index.html.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(__dirname, 'ads', 'src', 'og-card.html');
const OUT = path.join(ROOT, 'public', 'images', 'og-card.png');
const IMG = (name) => 'file:///' + path.join(ROOT, 'public', 'images', name).replace(/\\/g, '/');

const BROWSERS = [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const browser = BROWSERS.find((p) => fs.existsSync(p));
if (!browser) throw new Error('Edge or Chrome not found');

const COLORS = ['#ef4444', '#f97316', '#facc15', '#60a5fa', '#c084fc'];
const robots = COLORS.map((color, i) => `<img src="${IMG(`level-${i + 1}.png`)}" style="border-color:${color}">`).join('');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px}
body{background:#0f172a;color:#fff;font-family:'Segoe UI',Helvetica,Arial,sans-serif;overflow:hidden;position:relative;text-align:center}
.glow{position:absolute;width:760px;height:420px;border-radius:50%;background:#3b82f6;filter:blur(130px);opacity:.35;left:220px;top:150px}
.wrap{position:absolute;inset:0}
.brand{margin-top:42px;font-size:24px;letter-spacing:7px;font-weight:700;color:#60a5fa;text-transform:uppercase}
h1{margin-top:22px;font-size:66px;line-height:1.08;font-weight:800;letter-spacing:-1px}
.y{color:#eab308}
.row{display:flex;justify-content:center;margin-top:30px}
.row img{width:170px;height:170px;border-radius:50%;object-fit:cover;background:#fff;border:8px solid;margin:0 -10px}
.sub{margin-top:26px;font-size:30px;color:#e2e8f0}
.url{margin-top:6px;font-size:30px;font-weight:700;color:#fff}
</style></head><body><div class="glow"></div><div class="wrap">
    <div class="brand">Digital Wellbeing Score</div>
    <h1>Which digital archetype<br><span class="y">are you?</span></h1>
    <div class="row">${robots}</div>
    <div class="sub">Meet all five &rarr;</div>
    <div class="url">digitalwellbeingscore.app</div>
</div></body></html>`;

fs.mkdirSync(path.dirname(SRC), { recursive: true });
fs.writeFileSync(SRC, html);
execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${OUT}`, '--default-background-color=0f172aff', 'file:///' + SRC.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 60000 });
console.log(`og-card.png  ${fs.statSync(OUT).size} bytes`);
