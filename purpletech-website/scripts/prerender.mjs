// Writes real HTML for every page, so search engines and link previews see each page's own content.
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { oldPaths, paths, pageMeta, render } from '../dist-server/entry-server.js'

const SITE = process.env.SITE_URL ?? 'https://purpletech.in'
const template = readFileSync('dist/index.html', 'utf8')
const slash = (p) => (p.endsWith('/') ? p : `${p}/`)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const write = (file, html) => {
  const out = join('dist', file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
}
const page = (path) => {
  const { title, description } = pageMeta(path)
  const head = `<meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${SITE}${slash(path)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />`
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace('<!--head-->', () => head)
    .replace('<!--app-->', () => render(path))
}

for (const path of paths) write(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`, page(path))
write('404.html', page('/404').replace(/<link rel="canonical".*?>/, '<meta name="robots" content="noindex" />'))
for (const [from, to] of Object.entries(oldPaths))
  write(`${from.slice(1)}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>PurpleTech</title><link rel="canonical" href="${SITE}${slash(to.split('#')[0])}"><meta http-equiv="refresh" content="0; url=${to}"><a href="${to}">This page has moved</a></html>`)
// The server sends old addresses on by itself. The small pages above do it on hosts without .htaccess.
appendFileSync('dist/.htaccess', `\n<IfModule mod_rewrite.c>\nRewriteEngine On\n${Object.entries(oldPaths).map(([from, to]) => { const [path, id] = to.split('#'); return `RewriteRule ^${from.slice(1)}/?$ ${slash(path)}${id ? `#${id}` : ''} [R=301,NE,L]` }).join('\n')}\n</IfModule>\n`)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${SITE}${slash(p)}</loc></url>`).join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
rmSync('dist-server', { recursive: true })
console.log(`Prerendered ${paths.length} pages and ${Object.keys(oldPaths).length} redirects`)
