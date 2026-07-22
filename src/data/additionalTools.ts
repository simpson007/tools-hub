import type { ToolItem } from '../types/tool'
import { toolIconUrl } from '../utils/iconAssets'

type ToolRow = [key: string, title: string, desc?: string]

const universal = () => import('../components/Tools/shared/UniversalTool.vue')
const dedicated: Record<string, () => Promise<any>> = {
  'url-encode': () => import('../components/Tools/dev/UrlCodec.vue'),
  'uuid-batch': () => import('../components/Tools/data/UuidGenerator.vue'),
  'time-tran': () => import('../components/Tools/dev/Timestamp.vue'),
  'md5-online': () => import('../components/Tools/data/HashCalc.vue'),
  'json-online': () => import('../components/Tools/dev/JsonFormatter.vue'),
  'csv-json-pro': () => import('../components/Tools/data/CsvJson.vue'),
  'reg-test': () => import('../components/Tools/dev/RegexTest.vue'),
  'hash-hmac': () => import('../components/Tools/data/HashCalc.vue'),
  'base64': () => import('../components/Tools/dev/Base64Codec.vue'),
  'word-count-ref': () => import('../components/Tools/text/WordCount.vue'),
  'text-dedup-ref': () => import('../components/Tools/text/TextDedup.vue'),
  'unit-ref': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-length': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-area': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-weight': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-time': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-temperature': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-pressure': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-heat': () => import('../components/Tools/life/UnitConvert.vue'),
  'unit-power': () => import('../components/Tools/life/UnitConvert.vue'),
  'morse-ref': () => import('../components/Tools/fun/MorseCode.vue'),
  'pomodoro-ref': () => import('../components/Tools/life/Pomodoro.vue'),
  'qrcode-ref': () => import('../components/Tools/image/QrGenerate.vue'),
  'qrcode-scan-ref': () => import('../components/Tools/life/QrScan.vue'),
  'image-base64-ref': () => import('../components/Tools/image/ImageBase64.vue'),
  'image-compress-ref': () => import('../components/Tools/image/ImageCompress.vue'),
  'img-convert-ref': () => import('../components/Tools/image/ImageConvert.vue'),
  'snake-ref': () => import('../components/Tools/fun/SnakeGame.vue'),
  'sudoku-ref': () => import('../components/Tools/fun/SudokuGame.vue'),
  'memory-game': () => import('../components/Tools/reference/MemoryGame.vue'),
  'tetris': () => import('../components/Tools/reference/TetrisGame.vue'),
  'whack-a-mole': () => import('../components/Tools/reference/WhackAMoleGame.vue'),
  'game-2048': () => import('../components/Tools/reference/Game2048.vue'),
  'minesweeper': () => import('../components/Tools/reference/MinesweeperGame.vue'),
  'number-memory': () => import('../components/Tools/reference/NumberMemoryGame.vue'),
  'ai-gomoku': () => import('../components/Tools/reference/AiGomokuGame.vue'),
  'number-puzzle': () => import('../components/Tools/reference/KlotskiGame.vue'),
}

const makeTools = (category: string, rows: ToolRow[]): ToolItem[] => rows.map(([key, title, desc]) => ({
  key,
  title,
  desc: desc || `轻松高效的${title}工具。`,
  icon: toolIconUrl(category, key),
  category,
  component: dedicated[key] || universal,
}))

const dev: ToolRow[] = [
  ['random-password', '随机密码生成'], ['url-encode', 'URL编码/解码'], ['uuid-batch', 'UUID生成器'],
  ['time-tran', '时间戳转换'], ['md5-online', 'MD5在线加密'], ['json-online', 'Json在线转换'],
  ['csv-json-pro', 'CSV/TSV ↔ JSON 互转'], ['json-yaml', 'JSON/YAML 格式化对比'], ['reg-test', '正则测试工具'],
  ['reg-viz', '正则表达式可视化'], ['unicode', 'Unicode转中文'], ['http-status', 'HTTP状态码'],
  ['jwt', 'JWT解析'], ['file-size', '文件大小转换'], ['cron', 'Cron表达式生成器'],
  ['html-entity', 'html实体转义'], ['postman', '在线请求调试'], ['url-params', 'URL 参数解析/构造'],
  ['naming-case', '命名风格转换'], ['hash-hmac', '哈希校验/HMAC'], ['cookie', 'Cookie解析/构造'],
  ['base64', 'Base64编码/解码'], ['mysql-to-go', 'MySQL转Go结构体'], ['mongo-to-sqlite', 'MongoDB JSON 转 SQLite SQL'],
  ['short-link', '短链接生成器'], ['mock-data', 'Mock 数据生成器'], ['oss-manager', '阿里云 OSS 管理'],
]

const text: ToolRow[] = [
  ['diff', '文本对比'], ['markdown', 'markdown编辑器'], ['word-count-ref', '字数统计'],
  ['text-dedup-ref', '文本去重'], ['string-clean', '字符串去空格'], ['ascii-word', 'ASCII字形生成器'],
  ['rich-text', '在线文本编辑/HTML获取'], ['pdf-editor', 'PDF页眉页脚编辑器'], ['wechat-format', '公众号排版'],
  ['word-frequency', '词频统计分析'], ['text-crypto', '文本加密/解密'],
]

const education: ToolRow[] = [
  ['unit-ref', '单位换算'], ['physics', '物理公式查询'], ['math', '数学公式查询'], ['morse-ref', '摩斯电码'],
  ['scale-tran', '常用进制转换'], ['ascii', 'ASCII码表'], ['unit-length', '长度单位转换'],
  ['unit-area', '面积单位转换'], ['unit-weight', '重量单位转换'], ['unit-time', '时间单位转换'],
  ['unit-temperature', '温度单位转换'], ['unit-pressure', '压力单位转换'], ['unit-heat', '热量单位转换'],
  ['unit-power', '功率单位转换'], ['radiation', '物品辐射量示例'], ['math-3d', '3D数学方程式'],
  ['algorithm', '算法可视化'], ['land-area', '土地亩数计算器'], ['backend-docs', '后端技能文档'],
  ['logic-training', '逻辑思维训练'], ['countdown', '倒计时计时器'], ['pomodoro-ref', '番茄工作法'],
  ['arithmetic', '小学加减法练习'], ['zodiac', '星座运势查询'], ['bagua', '命理八卦工具'], ['mao-quotes', '毛选名句'],
]

const image: ToolRow[] = [
  ['pdf-to-image', 'PDF转图片'], ['qrcode-ref', '二维码生成'], ['qrcode-scan-ref', '二维码识别'],
  ['text-to-image', '文本转图片'], ['image-cut', '图片分割'], ['image-base64-ref', '图片、Base64互转'],
  ['image-compress-ref', '图片压缩'], ['skill-poster', '闲鱼技能海报生成器'], ['video-to-gif', '视频转GIF动图'],
  ['id-photo', '证件照生成'], ['img-convert-ref', 'PNG/JPG格式互转'], ['image-watermark', '图片水印'],
  ['old-photo-caption', '老照片加字'],
]

const chart: ToolRow[] = [
  ['bar-chart', '柱状图'], ['line-chart', '折线图'], ['pie-chart', '饼图'], ['scatter-chart', '散点图'],
]

const fun: ToolRow[] = [
  ['snake-ref', '贪吃蛇'], ['memory-game', '记忆力翻牌'], ['tetris', '俄罗斯方块'], ['whack-a-mole', '打地鼠'],
  ['game-2048', '2048'], ['minesweeper', '扫雷'], ['number-puzzle', '三国华容道', '经典三国曹操逃出华容道解谜益智游戏。'], ['sudoku-ref', '数独游戏'],
  ['ai-gomoku', 'AI五子棋'], ['gomoku-online', '双人对战五子棋'], ['guess-number', '猜数字游戏'],
  ['number-memory', '数字序号记忆'], ['hundred-billion', '假如你有100亿'], ['temp-chat', '临时聊天室'],
  ['flip-clock', '翻页时钟'], ['led-display', 'LED 显示屏'], ['confession-wall', '匿名告白墙'],
]

const random: ToolRow[] = [
  ['random-number', '生成随机数'], ['decision', '帮我决定'], ['coin', '抛硬币'], ['dice', '投骰子'],
  ['chinese-name', '随机中文人名生成'],
]

const other: ToolRow[] = [
  ['number-to-chinese', '数字转金额大写'], ['barrage', '手持弹幕'], ['palettes', '色板'],
  ['color-picker', 'Color选择器'], ['company-compare', '公司对比'], ['minimum-wage', '最低工资标准查询'],
  ['phone-directory', '号码一览'], ['video-parser', 'VIP视频解析'],
]

const ai: ToolRow[] = [
  ['ai-text-to-image', '在线文生图'], ['ai-hub', 'AI工具导航'], ['ai-variable-name', 'AI起变量名'],
  ['ai-name', 'AI起名'], ['ai-translate', 'AI翻译'], ['ai-essay', 'AI小学作文'],
  ['ai-motivation', 'AI每日励志鸡汤文'], ['ai-chat', 'AI对话'], ['ai-interview', 'AI面试'],
  ['ai-prompt', 'AI提示词仓库'], ['ai-text-to-video', 'AI文生视频'],
]

const content: ToolRow[] = [
  ['password-manager', '在线密码管理'], ['todos', '待办事项'], ['resume', '简历管理'], ['notes', '笔记备忘录'],
  ['qa-maker', 'QA问答页面制作'], ['weight-tracker', '体重记录'], ['bookmarks', '收藏夹/稍后读'],
  ['letter-writer', '在线写信工具'], ['season-scenery', '四季景色'],
]

const site: ToolRow[] = [['good-sites', '好物网站导航']]

export const additionalTools: ToolItem[] = [
  ...makeTools('dev', dev), ...makeTools('text', text),
  ...makeTools('education', education), ...makeTools('image', image),
  ...makeTools('chart', chart), ...makeTools('fun', fun),
  ...makeTools('random', random), ...makeTools('other', other),
  ...makeTools('ai', ai), ...makeTools('content', content), ...makeTools('site', site),
]
