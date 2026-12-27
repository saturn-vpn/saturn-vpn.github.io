#!/usr/bin/env node
// Local link and heading-anchor checker for the VitePress Markdown sources.
// Checks relative links, root-relative docs links, public assets, and #anchors.
// External http(s) links are intentionally not fetched here.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve, relative, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const docsDir = join(root, 'docs')
const publicDir = join(docsDir, 'public')

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', '.vitepress', '.git'].includes(name)) continue
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) out.push(...walk(p))
    else if (name.endsWith('.md')) out.push(p)
  }
  return out
}

function slugify(text) {
  const plain = text
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim()
    .toLowerCase()
  let slug = ''
  for (const ch of plain) {
    if (/[\p{L}\p{N}\s_-]/u.test(ch)) slug += ch === ' ' ? '-' : ch
  }
  return slug.replace(/-+/g, '-').replace(/^-|-$/g, '')
}

function headings(file) {
  const text = readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  const lines = text.split(/\r?\n/)
  const seen = new Map()
  const set = new Set()
  let fenced = false
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue }
    if (fenced) continue
    const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
    if (!m) continue
    const base = slugify(m[2])
    if (!base) continue
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    set.add(n === 0 ? base : `${base}-${n}`)
  }
  return set
}

const headingCache = new Map()
function anchorsFor(file) {
  if (!headingCache.has(file)) headingCache.set(file, headings(file))
  return headingCache.get(file)
}

function candidateFiles(base) {
  const list = [base]
  if (!extname(base)) list.push(`${base}.md`, join(base, 'index.md'))
  if (base.endsWith(sep)) list.push(join(base, 'index.md'))
  return list
}

function resolveDocLink(raw, fromFile) {
  let target = raw.trim().replace(/^<|>$/g, '')
  // Drop optional Markdown title after whitespace.
  target = target.replace(/\s+"[^"]*"$/, '').trim()
  if (!target || /^(https?:|mailto:|tel:|data:)/i.test(target)) return null
  const [pathPartRaw, anchor = ''] = target.split('#')
  const pathPart = decodeURIComponent(pathPartRaw.split('?')[0])
  if (!pathPart && anchor) {
    const file = fromFile
    return { file, anchor, raw: target }
  }
  let base
  if (pathPart.startsWith('/')) {
    base = join(docsDir, pathPart.slice(1))
  } else {
    base = resolve(dirname(fromFile), pathPart)
  }
  // A file in docs/public is served at the site root as well.
  let candidates = candidateFiles(base)
  if (!candidates.some(existsSync) && pathPart.startsWith('/')) {
    candidates = candidateFiles(join(publicDir, pathPart.slice(1)))
  }
  const found = candidates.find((p) => existsSync(p) && statSync(p).isFile())
  if (!found) return { missing: true, raw: target, fromFile }
  if (pathPart.startsWith('/') && found.startsWith(publicDir) && !anchor) return null
  const isMd = found.endsWith('.md')
  return { file: found, anchor, raw: target, isMd }
}

const files = walk(docsDir)
let errors = 0
let checked = 0
for (const file of files) {
  const text = readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  const lines = text.split(/\r?\n/)
  let fenced = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue }
    if (fenced) continue
    // Inline code spans should not be parsed as links.
    const cleaned = line.replace(/`[^`]*`/g, '')
    for (const m of cleaned.matchAll(/!?\[[^\]]*\]\(([^)\s]+(?:\s+"[^"]*")?)\)/g)) {
      const raw = m[1]
      const res = resolveDocLink(raw, file)
      if (!res) continue
      checked++
      const rel = relative(root, file).replaceAll('\\', '/')
      if (res.missing) {
        console.error(`MISSING  ${rel}:${i + 1} -> ${res.raw}`)
        errors++
        continue
      }
      if (res.anchor && res.file.endsWith('.md')) {
        const anchors = anchorsFor(res.file)
        if (!anchors.has(res.anchor.toLowerCase())) {
          console.error(`ANCHOR   ${rel}:${i + 1} -> ${res.raw} (known: ${[...anchors].slice(0, 8).join(', ')}...)`)
          errors++
        }
      }
    }
  }
}

if (errors > 0) {
  console.error(`\nLink check failed: ${errors} issue(s) across ${files.length} Markdown files.`)
  process.exit(1)
}
console.log(`Link check passed: ${checked} local links/anchors across ${files.length} Markdown files.`)
