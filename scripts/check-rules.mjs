#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const bemListOnly = args.includes('--bem-list')
const jsonMode = args.includes('--json')
const targets = args.filter((a) => !a.startsWith('--'))
const scanTargets = targets.length ? targets : ['pages', 'pages-sub', 'components', 'store', 'api', 'utils', 'main.js', 'App.vue']

const relOf = (file) => path.relative(ROOT, file).replace(/\\/g, '/')
const pagesJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'pages.json'), 'utf8').replace(/^\uFEFF/, ''))
const easycomKeys = Object.keys(pagesJson.easycom?.custom || {})
const workflowDoc = fs.readFileSync(path.join(ROOT, '.trae/rules/dev-workflow.md'), 'utf8')
const legacyBem = new Set(
  ((workflowDoc.match(/## 7\. 历史 BEM[\s\S]*?```text\n([\s\S]*?)```/) || [, ''])[1])
    .trim().split('\n').map((s) => s.trim()).filter(Boolean)
)

const NATIVES = new Set([
  'view', 'text', 'image', 'scroll-view', 'button', 'input', 'textarea', 'uni-icons',
  'block', 'template', 'swiper', 'swiper-item', 'checkbox', 'radio', 'label', 'picker',
  'canvas', 'cover-view', 'cover-image', 'movable-area', 'movable-view', 'rich-text',
  'progress', 'slider', 'switch', 'navigator', 'web-view', 'page-meta', 'navigation-bar',
  'root-portal', 'div', 'span', 'p', 'br', 'hr', 'img', 'ul', 'li',
  'slot', 'component', 'transition', 'transition-group', 'keep-alive', 'teleport', 'suspense',
  'map', 'video', 'camera', 'live-player', 'live-pusher'
])
const EXTERNAL_TAGS = new Set(['umi-barcode', 'tki-barcode'])

const collectFiles = (target) => {
  const abs = path.resolve(ROOT, target)
  if (!abs.startsWith(ROOT) || !fs.existsSync(abs)) return []
  if (fs.statSync(abs).isFile()) return /\.(vue|js)$/.test(abs) ? [abs] : []
  const out = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', 'unpackage', '.git'].includes(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(vue|js)$/.test(entry.name)) out.push(full)
    }
  }
  walk(abs)
  return out
}

const files = [...new Set(scanTargets.flatMap(collectFiles))].sort()
const lineAt = (text, index) => text.slice(0, index).split('\n').length
const matchesWithLine = (text, re) => {
  const out = []
  for (const m of text.matchAll(re)) out.push({ line: lineAt(text, m.index), match: m })
  return out
}

if (bemListOnly) {
  const bem = files.filter((f) => {
    if (!f.endsWith('.vue')) return false
    const css = (fs.readFileSync(f, 'utf8').match(/<style[^>]*>([\s\S]*?)<\/style>/) || [, ''])[1]
    return /\.[a-zA-Z0-9_-]+__[a-zA-Z0-9_-]+/.test(css)
  }).map(relOf)
  console.log(bem.join('\n'))
  process.exit(0)
}

const resolveImport = (spec, fromFile) => {
  let base
  if (spec.startsWith('@/')) base = spec.slice(2)
  else if (spec.startsWith('.')) base = path.normalize(path.join(path.dirname(fromFile), spec))
  else return null
  for (const c of [base, base + '.js', base + '.vue', path.join(base, 'index.js'), path.join(base, 'index.vue')]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c
  }
  return null
}

const exportsOf = (file, seen = new Set()) => {
  if (seen.has(file)) return new Set()
  seen.add(file)
  if (file.endsWith('.vue')) return new Set(['default'])
  const text = fs.readFileSync(file, 'utf8')
  const names = new Set()
  for (const m of text.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function|class)\s+([A-Za-z0-9_$]+)/g)) names.add(m[1])
  for (const m of text.matchAll(/export\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    const target = resolveImport(m[2], file)
    if (!target) continue
    const sub = exportsOf(target, seen)
    for (const part of m[1].split(',')) {
      const p = part.trim()
      if (!p) continue
      const [orig, alias] = p.split(/\s+as\s+/).map((x) => x.trim())
      if (sub.has(orig)) names.add(alias || orig)
    }
  }
  for (const m of text.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const p = part.trim()
      if (p) names.add(p.split(/\s+as\s+/).pop().trim())
    }
  }
  for (const m of text.matchAll(/export\s*\*\s*from\s*['"]([^'"]+)['"]/g)) {
    const target = resolveImport(m[1], file)
    if (target) for (const n of exportsOf(target, seen)) names.add(n)
  }
  if (/export\s+default/.test(text)) names.add('default')
  return names
}

const issues = []
const add = (rule, file, line, message) => issues.push({ rule, file: relOf(file), line, message })

for (const file of files) {
  const rel = relOf(file)
  const text = fs.readFileSync(file, 'utf8')
  const isApp = rel === 'App.vue'
  const isMain = rel === 'main.js'
  const isRequest = rel === 'utils/request.js'
  const code = file.endsWith('.vue')
    ? (text.match(/<script[^>]*>([\s\S]*?)<\/script>/) || [, ''])[1]
    : text
  const tpl = file.endsWith('.vue')
    ? (text.match(/<template>([\s\S]*?)<\/template>/) || [, ''])[1]
    : ''

  try {
    execFileSync('node', ['--input-type=module', '--check'], { input: code, stdio: ['pipe', 'pipe', 'pipe'] })
  } catch (e) {
    add('syntax', file, 1, String(e.stderr || e).toString().split('\n')[0])
  }

  for (const { line, match } of matchesWithLine(code, /^(?:export\s+)?(?:async\s+)?function\s+\w+\s*\(/gm)) {
    if (isMain && /createApp/.test(match[0])) continue
    add('no-top-function', file, line, '顶层 function 声明, 请改为箭头函数')
  }
  if (!isApp && file.endsWith('.vue')) {
    for (const { line } of matchesWithLine(code, /export\s+default\s*\{/g)) {
      add('no-options-api', file, line, '禁止 Options API, 使用 <script setup>')
    }
  }
  for (const { line } of matchesWithLine(code, /\bvar\s+\w+/g)) {
    add('no-var', file, line, '禁止 var, 使用 const / let')
  }
  for (const { line } of matchesWithLine(text, /lang=["'](?:less|scss)["']/g)) {
    add('no-less-scss', file, line, '禁止 less/scss, 使用原生 CSS')
  }
  for (const { line } of matchesWithLine(text, /:deep\(|::v-deep|\/deep\//g)) {
    add('no-deep', file, line, '禁止样式穿透')
  }
  if (!isApp) {
    for (const { line } of matchesWithLine(text, /::before/g)) {
      add('no-before', file, line, 'Skyline 不支持 ::before, 请用额外 view 元素')
    }
    for (const { line } of matchesWithLine(text, /100vh/g)) {
      add('no-100vh', file, line, 'Skyline 不支持 100vh, 用 flex + height: 100%')
    }
  }
  if (!isRequest) {
    for (const { line } of matchesWithLine(code, /uni\.(?:request|uploadFile)\s*\(/g)) {
      add('no-direct-request', file, line, '统一走 @/utils/request.js')
    }
    for (const { line } of matchesWithLine(code, /\.data\.data\b|res\.code\s*===/g)) {
      add('no-double-unwrap', file, line, 'request 拦截器已剥一层业务数据, 不要二次解包')
    }
  }
  for (const { line } of matchesWithLine(code, /uni\.getSystemInfoSync\s*\(|uni\.getSystemInfo\s*\(/g)) {
    add('no-deprecated-api', file, line, '废弃 API, 系统尺寸统一从 @/utils/nav 获取')
  }

  for (const sb of text.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)) {
    const attrs = sb[1]
    const css = sb[2]
    const cssStart = sb.index + sb[0].indexOf('>') + 1
    if (!isApp && !/scoped/.test(attrs)) {
      add('require-scoped', file, lineAt(text, sb.index), '新文件样式必须 scoped')
    }
    for (const { line, match } of matchesWithLine(css, /^[^\n]*\{/gm)) {
      if (isApp) continue
      const raw = match[0]
      const sel = raw.split('{')[0].trim()
      if (!sel || sel.startsWith('@') || sel.includes(':deep(')) continue
      const absLine = lineAt(text, cssStart) + line - 1
      if (/(?:^|[\s,>])(view|text|image|button|input|scroll-view|uni-icons|textarea|swiper|swiper-item)(?=[\s,.:>#+~[]|$)/.test(sel)) {
        add('no-tag-selector', file, absLine, `scoped 禁止标签选择器: ${sel}`)
      }
      if (sel.split(/\s+/).filter(Boolean).length > 2) {
        add('max-depth-2', file, absLine, `后代链超过 2 层: ${sel}`)
      }
    }
    if (/overflow-y\s*:\s*(?:auto|scroll)/.test(css)) {
      add('no-view-overflow-y', file, lineAt(text, sb.index), '滚动请用 scroll-view, 普通 view 的 overflow-y 在 Skyline 不生效')
    }
    for (const m of css.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
      const cls = m[1]
      const absLine = lineAt(text, cssStart) + lineAt(css, m.index) - 1
      if (/[A-Z]/.test(cls)) {
        add('class-kebab', file, absLine, `类名须全小写短横线: .${cls}`)
      } else if (cls.includes('__') && !legacyBem.has(rel)) {
        add('class-no-bem', file, absLine, `禁止 BEM 双下划线: .${cls}`)
      }
    }
  }

  if (tpl) {
    for (const { line, match } of matchesWithLine(tpl, /(?:^|[\s>])<([A-Z][A-Za-z0-9]*)\b/gm)) {
      add('kebab-tag', file, line, `模板标签须 kebab-case: <${match[1]}>`)
    }
    const imported = new Set()
    for (const m of code.matchAll(/import\s+([A-Za-z0-9_$]+)\s+from/g)) imported.add(m[1])
    for (const { line, match } of matchesWithLine(tpl, /(?:^|[\s>])<([a-z][a-z0-9-]*)\b/gm)) {
      const tag = match[1]
      if (NATIVES.has(tag) || EXTERNAL_TAGS.has(tag)) continue
      const easy = easycomKeys.some((k) => new RegExp(k).test(tag))
      const local = [...imported].some((n) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() === tag)
      if (!easy && !local) add('tag-not-registered', file, line, `标签未在 easycom 注册: <${tag}>`)
    }
  }

  for (const m of code.matchAll(/import\s+([^;]+?)\s+from\s+['"]([^'"]+)['"]/g)) {
    const clause = m[1].trim()
    const spec = m[2]
    if (/\.(png|jpe?g|gif|svg|webp|css|json|ttf|woff2?)$/i.test(spec)) continue
    const target = resolveImport(spec, file)
    if (!target) continue
    const line = lineAt(code, m.index)
    const rootCompRel = path.relative(path.join(ROOT, 'components'), target)
    if (rootCompRel && !rootCompRel.startsWith('..') && !path.isAbsolute(rootCompRel)) {
      add('no-import-root-components', file, line, '根 components 由 easycom 自动注入, 不要显式 import')
    }
    const avail = exportsOf(target)
    for (const part of (clause.match(/\{([^}]+)\}/) || [, ''])[1].split(',')) {
      const p = part.trim()
      if (!p) continue
      const orig = p.split(/\s+as\s+/)[0].trim()
      if (!avail.has(orig)) add('missing-export', file, line, `${spec} 未导出 ${orig}`)
    }
    const def = clause.split(',')[0].trim()
    if (def && !def.startsWith('{') && !def.startsWith('*') && !avail.has('default')) {
      add('missing-default-export', file, line, `${spec} 无默认导出`)
    }
  }
}

if (jsonMode) {
  console.log(JSON.stringify({ scanned: files.length, count: issues.length, issues }, null, 2))
} else {
  const byRule = {}
  for (const i of issues) byRule[i.rule] = (byRule[i.rule] || 0) + 1
  console.log(`规则机检: 扫描 ${files.length} 个文件, 违规 ${issues.length} 项`)
  for (const [rule, count] of Object.entries(byRule).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${rule}: ${count}`)
  }
  for (const i of issues) console.log(`[${i.rule}] ${i.file}:${i.line} ${i.message}`)
}
process.exit(issues.length ? 1 : 0)
