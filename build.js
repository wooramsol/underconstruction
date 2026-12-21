// Pre-renders the main page project list into index.html (for SEO & link previews).
// Run after editing projectData:   node build.js
const fs = require('fs');
const file = __dirname + '/index.html';
let html = fs.readFileSync(file, 'utf8');
const i = html.lastIndexOf('<script>');
const js = html.slice(i + 8, html.indexOf('</script>', i));
const pick = (re, name) => { const m = js.match(re); if (!m) throw new Error('not found: ' + name); return m[0]; };
const code = [
  pick(/const projectData = \[[\s\S]*?\n        \];/, 'projectData'),
  pick(/const THUMBS = \{[\s\S]*?\n        \};/, 'THUMBS'),
  pick(/function imgSrc[\s\S]*?\n        }\n/, 'imgSrc'),
  pick(/function imgSizeAttrs[\s\S]*?\n        }\n/, 'imgSizeAttrs'),
  pick(/function hintFor[\s\S]*?\n        }\n/, 'hintFor'),
  pick(/function mediaTag[\s\S]*?\n        }\n/, 'mediaTag'),
  pick(/function projectsHTML[\s\S]*?\n        }\n/, 'projectsHTML'),
  pick(/function dataHash[\s\S]*?\n        }\n/, 'dataHash'),
].join('\n');
const { out, hash } = new Function(code + '\nreturn { out: projectsHTML(), hash: dataHash() };')();
html = html.replace(/<main id="project-container" data-build="[^"]*"><!-- PROJECTS:START -->[\s\S]*?<!-- PROJECTS:END --><\/main>/,
  `<main id="project-container" data-build="${hash}"><!-- PROJECTS:START -->${out}<!-- PROJECTS:END --></main>`);
fs.writeFileSync(file, html);
console.log('index.html: pre-rendered', (out.match(/class="project-item[" ]/g) || []).length, 'projects, hash', hash);

// Prev / Next links on project detail pages, in the same order as the main page.
// Only projects with their own page (no external `link`, not a web app).
const projectData = new Function(pick(/const projectData = \[[\s\S]*?\n        \];/, 'projectData') + '\nreturn projectData;')();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// web apps (app: true) open in a new tab from the main page, so they're left out of prev/next
const seq = projectData.filter(p => !p.link && !p.app && fs.existsSync(`${__dirname}/${p.folder}.html`));
let navCount = 0;
seq.forEach((p, k) => {
  const f = `${__dirname}/${p.folder}.html`;
  let page = fs.readFileSync(f, 'utf8');
  if (!page.includes('gallery.css')) return;
  const prev = seq[(k - 1 + seq.length) % seq.length], next = seq[(k + 1) % seq.length];
  const nav = `<!-- PROJECT-NAV:START --><nav class="project-nav" aria-label="More projects">` +
    `<a class="pn-prev" href="${prev.folder}" rel="prev">← ${esc(prev.title)}</a>` +
    `<a class="pn-next" href="${next.folder}" rel="next">${esc(next.title)} →</a></nav><!-- PROJECT-NAV:END -->`;
  if (/<!-- PROJECT-NAV:START -->[\s\S]*?<!-- PROJECT-NAV:END -->/.test(page)) page = page.replace(/<!-- PROJECT-NAV:START -->[\s\S]*?<!-- PROJECT-NAV:END -->/, nav);
  else page = page.replace(/(\s*)<footer/, `\n  ${nav}$1<footer`);
  fs.writeFileSync(f, page); navCount++;
});
console.log('project pages: prev/next links updated on', navCount, 'pages');

// Global header (site pages only — independent projects like guestbook / tree / rps_machine are left alone).
// Edit the markup here, then run `node build.js`; every page between the GLOBAL-HEADER markers is updated.
const HEADER_ICONS = [
  ['📖', 'Guestbook', '/guestbook', false],
  ['🎄', 'Grow your tree', '/tree', true],
  ['🛠️', 'Adhocist Archive', '/adhocists', false],
  ['/icons/instagram.webp', 'Instagram', 'https://www.instagram.com/wooramsol', true],   // official Instagram glyph (unaltered, resized)
];
const headerHTML = (titleTag) => `<!-- GLOBAL-HEADER:START --><header class="gh"><div class="gh-in">` +
  `<${titleTag} class="gh-title-wrap"><a class="gh-title" href="/">Ramsol's Repository</a></${titleTag}>` +
  `<nav class="gh-icons" aria-label="Links">` +
  `<span class="gh-count" data-tip="Today's visitors" aria-label="Today's visitors"></span>` +
  HEADER_ICONS.map(([e, t, href, blank]) => `<a href="${href}" data-tip="${t}" aria-label="${t}"${blank ? ' target="_blank" rel="noopener"' : ''}>${e.startsWith('/') ? `<img src="${e}" width="22" height="22" alt="">` : e}</a>`).join('') +
  `</nav></div></header><script src="/visitors.js" defer></script><!-- GLOBAL-HEADER:END -->`;
const sitePages = fs.readdirSync(__dirname).filter(f => f.endsWith('.html')).filter(f => {
  const s = fs.readFileSync(`${__dirname}/${f}`, 'utf8');
  return s.includes('<!-- GLOBAL-HEADER:START -->');
});
sitePages.forEach(f => {
  const p = `${__dirname}/${f}`;
  const s = fs.readFileSync(p, 'utf8');
  // the main page's title is its <h1>; elsewhere the page has its own <h1> (project name)
  const out = s.replace(/<!-- GLOBAL-HEADER:START -->[\s\S]*?<!-- GLOBAL-HEADER:END -->/, headerHTML(f === 'index.html' ? 'h1' : 'div'));
  if (out !== s) fs.writeFileSync(p, out);
});
console.log('global header written to', sitePages.length, 'pages');
