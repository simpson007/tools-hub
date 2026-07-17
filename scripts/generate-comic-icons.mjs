#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const PROJECT_ROOT = '/Users/yushenjian/Desktop/Projects/yusj-Project/tools-hub'
const API_PROJECT = '/Users/yushenjian/Desktop/Projects/yusj-Project/chatgpt2api'
const OUTPUT_ROOT = '/Users/yushenjian/Desktop/Projects/yusj-Project/tools-web-master/image'
const PROMPT_FILE = join(PROJECT_ROOT, 'docs/中文文生图提示词-工具图标.md')
const API_URL = 'http://localhost:3000/v1/images/generations'
const CHROMA_HELPER = '/Users/yushenjian/.codex/skills/.system/imagegen/scripts/remove_chroma_key.py'

const argv = process.argv.slice(2)
const valueAfter = name => {
  const index = argv.indexOf(name)
  return index >= 0 ? argv[index + 1] : undefined
}
const dryRun = argv.includes('--dry-run')
const force = argv.includes('--force')
const keepSources = argv.includes('--keep-sources')
const only = valueAfter('--only')
const limit = Number(valueAfter('--limit') || 0)
const maxAttempts = Number(valueAfter('--max-attempts') || 5)
const retrySalt = valueAfter('--retry-salt') || ''

const dedicatedCategory = {
  'word-count': 'text', 'text-dedup': 'text', 'case-convert': 'text', 'sfn-convert': 'text',
  'json-format': 'dev', 'base64-codec': 'dev', 'url-codec': 'dev', timestamp: 'dev', 'regex-test': 'dev',
  'image-compress': 'image', 'image-convert': 'image', 'image-base64': 'image', 'qr-generate': 'image',
  'csv-json': 'data', 'hash-calc': 'data', 'uuid-generator': 'data',
  'qr-scan': 'life', 'unit-convert': 'life', pomodoro: 'life', 'date-calc': 'life',
  'morse-code': 'fun', 'snake-game': 'fun', 'sudoku-game': 'fun', 'typing-practice': 'fun',
}

const sectionCategory = {
  '四、开发运维工具': 'dev', '五、文本处理工具': 'text', '六、教育学术工具': 'education',
  '七、图片与视频工具': 'image', '八、数据图表工具': 'chart', '九、娱乐游戏工具': 'fun',
  '十、选择随机工具': 'random', '十一、其他工具': 'other', '十二、AI 工具': 'ai',
  '十三、内容管理与网站导航': 'content',
}

function parseCatalog() {
  const markdown = readFileSync(PROMPT_FILE, 'utf8')
  const master = markdown.match(/### 统一风格母提示词\n\n> ([\s\S]*?)\n\n### 统一负面提示词/)?.[1]?.trim()
  const negative = markdown.match(/### 统一负面提示词\n\n> ([\s\S]*?)\n\n### 完整提示词示例/)?.[1]?.trim()
  if (!master || !negative) throw new Error('无法从提示词文档解析母提示词或负面提示词')

  let section = ''
  const items = []
  for (const line of markdown.split('\n')) {
    if (line.startsWith('## ')) section = line.slice(3).trim()
    const match = line.match(/^- `([^`]+)`｜([^：]+)：(.+)$/)
    if (!match) continue
    const [, key, title, subject] = match
    let category = sectionCategory[section] || dedicatedCategory[key]
    if (section === '二、品牌与分类图标') category = key.startsWith('category-') ? 'categories' : 'brand'
    if (key === 'good-sites') category = 'site'
    if (!category) throw new Error(`无法确定 ${key} 的分类（章节：${section}）`)
    const reuse = subject.match(/复用 `([^`]+)`/)?.[1]
    items.push({ key, title, subject, category, reuse })
  }
  return { master, negative, items }
}

function buildPrompt(master, negative, item) {
  const style = master
    .replace('正方形 1:1，透明背景 PNG，高清，图标级精度。', '正方形 1:1，高清，图标级精度。背景必须是完全均匀的纯色 #FF00FF，不得有阴影、渐变、纹理、反射、地面或光照变化，主体不得使用 #FF00FF。')
    .replace('不要边框容器', '只生成一枚独立图标。不要边框容器')
  return [
    style,
    `本张图片唯一主题：${item.title}。${item.subject}`,
    '极重要：画面中只能出现一枚完整的独立图标，绝对不要生成图标合集、九宫格、图标网格、设计稿、对比方案、多个版本、文字标题、功能说明或界面截图。不要把提示词里的多个概念分别画成多个图标，它们必须融合成一个紧凑主体。',
    `禁止出现：${negative}`,
  ].join('\n\n')
}

function readAuthKey() {
  const config = JSON.parse(readFileSync(join(API_PROJECT, 'config.json'), 'utf8'))
  const key = String(config['auth-key'] || '')
  if (!key) throw new Error('chatgpt2api/config.json 中未找到 auth-key')
  return key
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function fetchJson(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) })
  const text = await response.text()
  let payload
  try { payload = JSON.parse(text) } catch { throw new Error(`接口返回非 JSON（HTTP ${response.status}）：${text.slice(0, 300)}`) }
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${JSON.stringify(payload).slice(0, 600)}`)
  return payload
}

async function requestImage(authKey, prompt, key, attempt) {
  const promptHash = createHash('sha256')
    .update(prompt)
    .update('\0')
    .update(retrySalt)
    .digest('hex')
    .slice(0, 10)
  const clientTaskId = `comicbox-${key}-${promptHash}-${attempt}`
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${authKey}` }
  let submitted = false
  for (let submitAttempt = 1; submitAttempt <= 3 && !submitted; submitAttempt++) {
    try {
      await fetchJson('http://localhost:3000/api/image-tasks/generations', {
        method: 'POST', headers,
        body: JSON.stringify({ client_task_id: clientTaskId, model: 'gpt-image-2', prompt, size: '1024x1024', quality: 'auto' }),
      })
      submitted = true
    } catch (error) {
      if (submitAttempt === 3) throw error
      await sleep(submitAttempt * 3000)
    }
  }

  const pollDeadline = Date.now() + 4 * 60 * 1000
  let task
  while (Date.now() < pollDeadline) {
    try {
      const payload = await fetchJson(`http://localhost:3000/api/image-tasks?ids=${encodeURIComponent(clientTaskId)}`, { headers })
      task = payload.items?.[0]
      if (task?.status === 'success') break
      if (task?.status === 'error') {
        const taskError = new Error(task.error || '图片任务失败')
        taskError.name = 'ImageTaskError'
        throw taskError
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'ImageTaskError') throw error
    }
    await sleep(3000)
  }
  if (!task || task.status !== 'success') {
    const timeoutError = new Error(`图片任务超过 4 分钟无结果：${clientTaskId}`)
    timeoutError.name = 'ImageTaskTimeout'
    throw timeoutError
  }
  const item = task.data?.[0]
  if (item?.b64_json) return Buffer.from(item.b64_json, 'base64')
  const url = item?.url
  if (!url) throw new Error(`任务响应中没有图片：${JSON.stringify(task).slice(0, 600)}`)
  const imageResponse = await fetch(new URL(url, 'http://localhost:3000').href, { signal: AbortSignal.timeout(2 * 60 * 1000) })
  if (!imageResponse.ok) throw new Error(`下载图片失败：HTTP ${imageResponse.status}`)
  return Buffer.from(await imageResponse.arrayBuffer())
}

function removeChroma(source, target) {
  execFileSync('python3', [
    CHROMA_HELPER, '--input', source, '--out', target, '--auto-key', 'border', '--soft-matte',
    '--transparent-threshold', '14', '--opaque-threshold', '210', '--despill',
  ], { stdio: 'pipe' })
}

function appendProgress(entry) {
  mkdirSync(OUTPUT_ROOT, { recursive: true })
  const file = join(OUTPUT_ROOT, 'generation-progress.jsonl')
  writeFileSync(file, `${JSON.stringify(entry)}\n`, { flag: 'a' })
}

async function main() {
  const { master, negative, items } = parseCatalog()
  const unique = items.filter(item => !item.reuse)
  let selected = only ? unique.filter(item => item.key === only) : unique
  if (limit > 0) selected = selected.slice(0, limit)
  const aliases = items.filter(item => item.reuse)

  console.log(`目录条目 ${items.length} 个；需要接口生成 ${unique.length} 张；复用别名 ${aliases.length} 张。`)
  console.log(`输出目录：${OUTPUT_ROOT}`)
  if (retrySalt) console.log(`重试命名空间：${retrySalt}`)
  if (only && !selected.length) throw new Error(`未找到可生成的 key：${only}`)
  if (dryRun) {
    for (const item of selected) console.log(`${item.category}/${item.key}.png <- ${item.title}`)
    return
  }

  const authKey = readAuthKey()
  let success = 0
  let skipped = 0
  let failed = 0
  let quotaExhausted = false

  generationQueue:
  for (let index = 0; index < selected.length; index++) {
    const item = selected[index]
    const categoryDir = join(OUTPUT_ROOT, item.category)
    const sourceDir = join(OUTPUT_ROOT, '.sources', item.category)
    const target = join(categoryDir, `${item.key}.png`)
    const source = join(sourceDir, `${item.key}.png`)
    mkdirSync(categoryDir, { recursive: true })
    mkdirSync(sourceDir, { recursive: true })
    if (!force && existsSync(target) && statSync(target).size > 1024) {
      skipped++
      console.log(`[${index + 1}/${selected.length}] 跳过已有 ${item.category}/${item.key}.png`)
      continue
    }

    const prompt = buildPrompt(master, negative, item)
    let completed = false
    for (let attempt = 1; attempt <= maxAttempts && !completed; attempt++) {
      const startedAt = Date.now()
      console.log(`[${index + 1}/${selected.length}] 生成 ${item.title} (${item.key})，尝试 ${attempt}/${maxAttempts}…`)
      try {
        const bytes = await requestImage(authKey, prompt, item.key, attempt)
        const tempSource = `${source}.tmp`
        writeFileSync(tempSource, bytes)
        renameSync(tempSource, source)
        const tempTarget = `${target}.tmp.png`
        removeChroma(source, tempTarget)
        renameSync(tempTarget, target)
        if (!keepSources) unlinkSync(source)
        completed = true
        success++
        const seconds = Math.round((Date.now() - startedAt) / 1000)
        appendProgress({ key: item.key, title: item.title, category: item.category, status: 'success', seconds, path: target, at: new Date().toISOString() })
        console.log(`[${index + 1}/${selected.length}] 完成 ${item.category}/${item.key}.png（${seconds}s）`)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.error(`[${index + 1}/${selected.length}] 失败：${message}`)
        if (/no available image quota|insufficient_quota/i.test(message)) {
          quotaExhausted = true
          failed++
          appendProgress({ key: item.key, title: item.title, category: item.category, status: 'blocked', error: message, at: new Date().toISOString() })
          console.error('图片额度已耗尽，停止接口请求；继续处理可复用图标并写入清单。')
          break
        }
        if (error instanceof Error && error.name === 'ImageTaskTimeout') {
          console.error('检测到僵住任务，重启 chatgpt2api 容器后继续队列…')
          execFileSync('docker', ['restart', 'chatgpt2api'], { stdio: 'ignore' })
          await sleep(6000)
        }
        if (attempt < maxAttempts) await sleep(Math.min(60_000, attempt * 10_000))
        else {
          failed++
          appendProgress({ key: item.key, title: item.title, category: item.category, status: 'failed', error: message, at: new Date().toISOString() })
        }
      }
    }
    if (quotaExhausted) break generationQueue
  }

  for (const item of aliases) {
    const sourceItem = items.find(candidate => candidate.key === item.reuse)
    if (!sourceItem) {
      console.error(`复用失败：${item.key} 找不到来源 ${item.reuse}`)
      failed++
      continue
    }
    const source = join(OUTPUT_ROOT, sourceItem.category, `${sourceItem.key}.png`)
    const target = join(OUTPUT_ROOT, item.category, `${item.key}.png`)
    if (!existsSync(source)) continue
    mkdirSync(dirname(target), { recursive: true })
    if (force || !existsSync(target)) copyFileSync(source, target)
  }

  const manifest = items.map(item => ({
    key: item.key, title: item.title, category: item.category, reused_from: item.reuse || null,
    path: `${item.category}/${item.key}.png`, exists: existsSync(join(OUTPUT_ROOT, item.category, `${item.key}.png`)),
  }))
  writeFileSync(join(OUTPUT_ROOT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`本轮结束：成功 ${success}，跳过 ${skipped}，失败 ${failed}。`)
  if (quotaExhausted) console.log('恢复额度后直接再次运行本命令即可从缺失文件处继续。')
  if (failed) process.exitCode = 1
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack : error)
  process.exitCode = 1
})
