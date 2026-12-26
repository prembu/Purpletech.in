// Checks the finished files in `dist`. Run `npm run build` first.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const files = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => f.replaceAll('\\', '/'))
const read = (file) => readFileSync(join('dist', file), 'utf8')
const all = Object.fromEntries(files.map((f) => [f, read(f)]))
const isRedirect = (html) => html.includes('http-equiv="refresh"')
const pages = Object.entries(all).filter(([, html]) => !isRedirect(html))
/** The file behind an address, or undefined. */
const fileFor = (path) => {
  const clean = path.replace(/^\/|\/$/g, '')
  return [clean, `${clean}/index.html`.replace(/^\//, '')].find((f) => f && existsSync(join('dist', f)) && statSync(join('dist', f)).isFile())
}
const matches = (html, pattern) => [...html.matchAll(pattern)].map((m) => m[1].replaceAll('&amp;', '&'))

test('the site has all of its pages', () => assert.ok(pages.length >= 30, `only ${pages.length}`))

test('every page has one heading, its own title and its own description', () => {
  const seen = { title: new Set(), description: new Set() }
  for (const [file, html] of pages) {
    assert.equal(matches(html, /<(h1)[ >]/g).length, 1, `${file}: h1`)
    for (const [kind, pattern] of [['title', /<title>(.*?)<\/title>/g], ['description', /name="description" content="(.*?)"/g]]) {
      const [text] = matches(html, pattern)
      assert.ok(text, `${file}: no ${kind}`)
      assert.ok(!seen[kind].has(text), `${file}: ${kind} is used twice`)
      seen[kind].add(text)
    }
  }
})

test('every link inside the site leads to a page, and to a place that exists on it', () => {
  for (const [file, html] of pages) {
    for (const href of matches(html, /href="([/#][^"]*)"/g)) {
      const [path, id] = href.split('#')
      const target = path ? fileFor(path.split('?')[0]) : file
      assert.ok(target, `${file}: ${href}`)
      if (id && target.endsWith('.html')) assert.ok(all[target].includes(`id="${id}"`), `${file}: ${href}`)
    }
  }
})

test('every picture and script exists', () => {
  for (const [file, html] of pages)
    for (const src of [...matches(html, /(?:src|srcSet)="(\/[^" ]+)"/g), ...matches(html, /url\((\/[^)]+)\)/g)]) assert.ok(fileFor(src), `${file}: ${src}`)
})

test('every old address leads straight to a page', () => {
  const redirects = Object.entries(all).filter(([, html]) => isRedirect(html))
  assert.ok(redirects.length > 0)
  for (const [file, html] of redirects) {
    const [path, id] = matches(html, /url=([^"]+)"/g)[0].split('#')
    const target = fileFor(path)
    assert.ok(target && !isRedirect(all[target]), `${file}: ${path}`)
    if (id) assert.ok(all[target].includes(`id="${id}"`), `${file}: #${id}`)
    assert.ok(read('.htaccess').includes(`^${file.replace('/index.html', '')}/?$`), `${file}: missing in .htaccess`)
  }
})

test('the sitemap lists every page', () => {
  const listed = matches(read('sitemap.xml'), /<loc>https?:\/\/[^/]+(.*?)<\/loc>/g)
  assert.equal(new Set(listed).size, pages.length - 1) // all but the "not found" page
  for (const path of listed) assert.ok(path === '/' || fileFor(path), path)
})

test('the server is told how long browsers may keep files, and only files that change their name are kept for good', () => {
  const rules = [...read('.htaccess').matchAll(/<FilesMatch "(.+?)">\s*Header set Cache-Control "(.+?)"/g)].map(([, name, value]) => [new RegExp(name), value])
  // As on the server, the last rule that fits wins.
  const kept = (file) => rules.filter(([name]) => name.test(file.split('/').pop())).at(-1)?.[1] ?? ''
  assert.equal(kept('index.html'), 'no-cache')
  for (const file of readdirSync('dist', { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => /\.(js|css|woff2|webp|png|svg)$/.test(f))) {
    if (file.startsWith('assets/')) assert.match(kept(file), /immutable/, file)
    else assert.doesNotMatch(kept(file), /immutable/, file)
  }
})

test('every photograph has its three cuts and a preview', () => {
  const names = [...readFileSync('src/data/blurs.ts', 'utf8').matchAll(/^\s*'?([\w-]+)'?: '/gm)].map((m) => m[1])
  const photos = readdirSync('dist/photos').filter((f) => /^(?!.*-(sm|tall)\.webp$).*\.webp$/.test(f)).map((f) => f.slice(0, -5))
  assert.deepEqual(photos.filter((p) => !names.includes(p)), [])
  for (const name of photos) for (const cut of ['-sm', '-tall']) assert.ok(existsSync(`dist/photos/${name}${cut}.webp`), `${name}${cut}`)
})
