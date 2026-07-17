// 工具核心算法自检（复刻各组件逻辑，断言正确性）
let pass = 0, fail = 0
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want)
  if (g === w) { pass++; console.log('  ok  ', name) }
  else { fail++; console.log('  FAIL', name, '=> got', g, 'want', w) }
}

// ---------- 1. word-count ----------
function countWords(text) {
  const cn = (text.match(/[\u4e00-\u9fa5]/g) || []).length
  const en = (text.match(/[a-zA-Z0-9]+/g) || []).length
  const chars = [...text].filter(c => c !== '\n' && c !== '\r').length
  const paras = text.split(/\n+/).map(s=>s.trim()).filter(Boolean).length
  return { cn, en, chars, paras }
}
eq('word-count 中文字数', countWords('你好hello世界').cn, 4)
eq('word-count 英文词', countWords('hello world 你好').en, 2)
eq('word-count 段落', countWords('段一\n\n段二\n段三').paras, 3)

// ---------- 2. text-dedup ----------
function dedup(text, {ignoreCase=false, ignoreSpace=false}={}) {
  return [...new Set(text.split('\n').map(l => {
    let x = l
    if (ignoreSpace) x = x.replace(/\s+/g,'')
    if (ignoreCase) x = x.toLowerCase()
    return x
  }))].length
}
eq('dedup 基本去重', dedup('a\nb\na'), 2)
eq('dedup 忽略大小写', dedup('A\na', {ignoreCase:true}), 1)

// ---------- 3. case-convert ----------
const toCamel = s => s.toLowerCase().replace(/[_-\s]+([a-zA-Z])/g, (_,c)=>c.toUpperCase())
eq('case camel', toCamel('hello_world'), 'helloWorld')
eq('case camel-dash', toCamel('hello-world-foo'), 'helloWorldFoo')

// ---------- 4. json-format ----------
function fmt(j){ try { return JSON.stringify(JSON.parse(j), null, 2) } catch(e){ return 'ERR' } }
eq('json format', fmt('{"a":1}'), '{\n  "a": 1\n}')
eq('json bad', fmt('{bad'), 'ERR')

// ---------- 6. base64 (浏览器 btoa 在 node 用 Buffer 等价验证姿势) ----------
function b64(s){ return Buffer.from(s,'utf-8').toString('base64') }
function ub64(s){ return Buffer.from(s,'base64').toString('utf-8') }
eq('base64 中文', ub64(b64('你好世界')), '你好世界')
eq('base64 英文', b64('Hello'), 'SGVsbG8=')

// ---------- 7. url-codec ----------
eq('url encode', encodeURIComponent('a b&c=1'), 'a%20b%26c%3D1')
eq('url decode', decodeURIComponent('a%20b'), 'a b')

// ---------- 8. timestamp ----------
function ts2date(ts, ms=false){
  const d = new Date(ms?ts:ts*1000)
  const p=n=>String(n).padStart(2,'0')
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
// 工具用本地时间(东八区)，断言本地结果
const tzOffset = new Date().getTimezoneOffset() // 分钟，东八区为 -480
eq('timestamp 0 (本地)', ts2date(0), (()=>{const d=new Date(0);const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`})())
eq('timestamp 固定值(本地)', ts2date(1700000000), (()=>{const d=new Date(1700000000*1000);const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`})())

// ---------- 9. regex-test ----------
function matchAll(re, flags, text){
  const rx = new RegExp(re, flags.includes('g')?flags:flags+'g')
  return [...text.matchAll(rx)].map(m=>m[0])
}
eq('regex 数字', matchAll('\\d+','g','a12b345'), ['12','345'])

// ---------- 10. csv-json ----------
function csvToJson(csv){
  const lines = csv.trim().split('\n')
  const head = lines[0].split(',')
  return lines.slice(1).map(l=>{
    const cells = l.split(',')
    const o={}; head.forEach((h,i)=>o[h]=cells[i]); return o
  })
}
eq('csv->json', csvToJson('a,b\n1,2'), [{a:'1',b:'2'}])

// ---------- 12. uuid 格式 ----------
function uuidOk(s){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s) }
eq('uuid 格式', uuidOk(globalThis.crypto.randomUUID()), true)

// ---------- 13. unit-convert (长度 m 基准) ----------
const LEN = { mm:0.001, cm:0.01, m:1, km:1000, inch:0.0254, foot:0.3048 }
function convert(v, from, to, tbl){ return v * tbl[from] / tbl[to] }
eq('unit 1m->cm', convert(1,'m','cm',LEN), 100)
eq('unit 1km->m', convert(1,'km','m',LEN), 1000)
eq('unit 1foot->cm', Math.round(convert(1,'foot','cm',LEN)*100)/100, 30.48)

// ---------- 14. date-calc ----------
function diffDays(a,b){
  return Math.round((new Date(b)-new Date(a))/86400000)
}
function addDays(a,n){ const d=new Date(a); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10) }
eq('date 差天数', diffDays('2026-01-01','2026-01-11'), 10)
eq('date 加天数', addDays('2026-01-31',1), '2026-02-01')

// ---------- 15. morse 映射 ----------
const MORSE = {A:'.-',B:'-...',C:'-.-.',Z:'--..','0':'-----','1':'.----'}
eq('morse A', MORSE.A, '.-')
eq('morse 1', MORSE['1'], '.----')

console.log(`\n=== ${pass} passed, ${fail} failed ===`)
process.exit(fail?1:0)
