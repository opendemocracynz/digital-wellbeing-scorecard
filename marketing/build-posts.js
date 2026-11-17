// marketing/build-posts.js
//
// Builds organic social post images (1080x1350, the 4:5 portrait size that works on both the
// Facebook and Instagram feeds):   node marketing/build-posts.js
// Output: marketing/posts/*.png (HTML sources in marketing/posts/src/). Copy for each post is in
// marketing/POSTS.md. Edit the text below and re-run to regenerate.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'posts');
const SRC = path.join(OUT, 'src');
fs.mkdirSync(SRC, { recursive: true });

const IMG = (name) => 'file:///' + path.join(ROOT, 'public', 'images', name).replace(/\\/g, '/');
const BROWSERS = [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const browser = BROWSERS.find((p) => fs.existsSync(p));
if (!browser) throw new Error('Edge or Chrome not found');

const W = 1080;
const H = 1350;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px}
body{background:#0f172a;color:#fff;font-family:'Segoe UI',Helvetica,Arial,sans-serif;overflow:hidden;position:relative}
.glow{position:absolute;border-radius:50%;filter:blur(130px);opacity:.3}
.wrap{position:absolute;inset:0;padding:96px 88px}
.brand{font-size:28px;letter-spacing:8px;font-weight:700;color:#60a5fa;text-transform:uppercase}
.tag{display:inline-block;margin-top:44px;font-size:30px;letter-spacing:6px;font-weight:700;text-transform:uppercase}
h1{font-size:104px;line-height:1.05;font-weight:800;letter-spacing:-2px;margin-top:28px}
.y{color:#eab308}
p.sub{font-size:44px;line-height:1.3;color:#cbd5e1;margin-top:34px}
.foot{position:absolute;left:88px;bottom:90px;font-size:34px;color:#cbd5e1;line-height:1.3}
.foot b{color:#fff}
.circle{border-radius:50%;object-fit:cover;background:#fff}
`;

const ROBOT = (level, color) => `<img class="circle" src="${IMG(`level-${level}.png`)}" width="380" height="380" style="position:absolute;right:88px;bottom:150px;border:10px solid ${color};box-shadow:0 0 80px ${color}66">`;
const FOOT = '<div class="foot"><b>Free 3-minute scorecard</b><br>digitalwellbeingscore.app</div>';

const posts = [];
function post(name, glow, body, extraCss = '') {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}${extraCss}</style></head><body>
        <div class="glow" style="width:760px;height:760px;background:${glow};right:-260px;bottom:-200px"></div>
        <div class="wrap">${body}</div></body></html>`;
    fs.writeFileSync(path.join(SRC, `${name}.html`), html);
    posts.push(name);
}

// 1. Founder: the low point (dark photo shown at its native 560px so it stays small and low-resolution)
post('post-01-founder-dark', '#6d28d9', `
    <div class="brand">Digital Wellbeing Score</div>
    <h1 style="font-size:92px">2am. Not working. Not sleeping. <span class="y">Just scrolling.</span></h1>
    <img src="${IMG('founder-dark.jpg')}" width="560" height="560" style="position:absolute;left:260px;top:640px;border-radius:20px;border:2px solid #334155">
    <div class="foot" style="left:0;right:0;text-align:center;bottom:64px;font-size:38px"><b>I was a Zombie Clickslave.</b></div>`);

// 3. What actually worked (happy photo)
post('post-02-what-worked', '#eab308', `
    <div class="brand">Digital Wellbeing Score</div>
    <h1 style="font-size:92px">Willpower didn&rsquo;t work. <span class="y">A harder-to-break boundary did.</span></h1>
    <img class="circle" src="${IMG('founder-happy.jpg')}" width="330" height="330" style="position:absolute;right:88px;bottom:190px;border:8px solid #eab308">
    <div class="foot"><b>Today I&rsquo;m more often in control.</b><br>Here&rsquo;s the quiz I built along the way.</div>`);

// 4-7. Quick wins, one per pillar
const quickWins = [
    ['sleep', 'Sleep', '#60a5fa', 1, 'Charge your phone <span class="y">outside the bedroom</span> tonight.', 'Or at least across the room. Your sleep will notice.'],
    ['focus', 'Calm', '#f97316', 3, 'Turn off every notification <span class="y">except real people.</span>', 'Then notice how often you reach for the phone anyway.'],
    ['people', 'Connection', '#22c55e', 4, 'One meal a day. <span class="y">Phone out of sight.</span>', 'Not face-down on the table. Out of sight.'],
    ['attention', 'Attention', '#c084fc', 5, 'Check email at <span class="y">two or three set times.</span>', 'Close it in between. Get long stretches of focus back.'],
];
quickWins.forEach(([key, label, color, robot, headline, sub], i) => {
    post(`post-0${i + 3}-quick-win-${key}`, color, `
        <div class="brand">Digital Wellbeing Score</div>
        <div class="tag" style="color:${color}">Quick win &middot; ${label}</div>
        <h1>${headline}</h1>
        <p class="sub">${sub}</p>
        ${ROBOT(robot, color)}
        ${FOOT}`);
});

// 8. Question post (invites a comment)
post('post-07-question', '#3b82f6', `
    <div class="brand">Digital Wellbeing Score</div>
    <h1 style="font-size:84px">Where does your phone <span class="y">sleep at night?</span></h1>
    <div style="margin-top:44px;font-size:40px;line-height:1.5;color:#e2e8f0">
        <div><b style="color:#60a5fa">A</b>&nbsp; Under my pillow or next to me in bed</div>
        <div><b style="color:#60a5fa">B</b>&nbsp; On the nightstand, within arm&rsquo;s reach</div>
        <div><b style="color:#60a5fa">C</b>&nbsp; In the bedroom, but across the room</div>
        <div><b style="color:#60a5fa">D</b>&nbsp; In another room entirely</div>
        <div><b style="color:#60a5fa">E</b>&nbsp; Turned off, or in a box</div>
    </div>
    ${ROBOT(2, '#f97316')}
    <div class="foot"><b>Tell us your letter.</b><br>Question 2 of 15 in the scorecard.</div>`);

// 9. Explainer
post('post-08-how-it-works', '#3b82f6', `
    <div class="brand">Digital Wellbeing Score</div>
    <h1 style="font-size:96px;margin-top:60px">15 questions.<br>5 archetypes.<br>4 pillars.<br><span class="y">3 minutes.</span></h1>
    <p class="sub" style="font-size:40px">See what your habits say about you, and one small thing to try first.</p>
    <div style="position:absolute;left:0;right:0;bottom:200px;display:flex;justify-content:center">${[1, 2, 3, 4, 5].map((n, i) => `<img class="circle" src="${IMG(`level-${n}.png`)}" width="190" height="190" style="border:8px solid ${['#ef4444', '#f97316', '#facc15', '#60a5fa', '#c084fc'][i]};margin:0 -12px">`).join('')}</div>
    ${FOOT}`);

// ---- Render -----------------------------------------------------------------------------------
for (const name of posts) {
    const src = 'file:///' + path.join(SRC, `${name}.html`).replace(/\\/g, '/');
    const out = path.join(OUT, `${name}.png`);
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${out}`, '--default-background-color=0f172aff', src], { stdio: 'ignore', timeout: 60000 });
    console.log(`${name}.png`);
}
