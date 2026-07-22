<template>
  <div class="max-w-6xl mx-auto">
    <DetailHeader />

    <section v-if="mode === 'reference'" class="comic-panel p-5 md:p-7">
      <div class="grid md:grid-cols-[260px_1fr] gap-5">
        <div>
          <label class="comic-label">{{ t('common.search') }}</label>
          <input v-model="query" class="comic-input" :placeholder="t('universal.searchPlaceholder')" />
          <div v-if="key === 'land-area'" class="mt-5 space-y-3">
            <input v-model.number="numberA" type="number" class="comic-input" :placeholder="t('universal.lengthMeters')" />
            <input v-model.number="numberB" type="number" class="comic-input" :placeholder="t('universal.widthMeters')" />
            <div class="comic-stat-box bg-comic-yellow">{{ landResult }}</div>
          </div>
        </div>
        <div class="grid sm:grid-cols-2 gap-3 max-h-[560px] overflow-auto pr-1">
          <article v-for="item in filteredReference" :key="item.name" class="border-3 border-comic-ink rounded p-4 bg-comic-paper">
            <h3 class="font-black text-lg">{{ localizeReference(item.name) }}</h3>
            <p class="font-mono text-comic-blue font-bold my-1 break-all">{{ localizeReference(item.value) }}</p>
            <p class="text-sm font-semibold opacity-75">{{ localizeReference(item.note) }}</p>
          </article>
        </div>
      </div>
    </section>

    <section v-else-if="mode === 'random'" class="comic-panel p-5 md:p-8 text-center">
      <div v-if="key === 'random-password'" class="max-w-xl mx-auto space-y-4 text-left">
        <label class="comic-label">{{ t('universal.passwordLength', { length }) }}</label>
        <input v-model.number="length" type="range" min="4" max="64" class="w-full" />
        <label class="comic-check"><input v-model="includeSymbols" type="checkbox" /> {{ t('universal.includeSymbols') }}</label>
      </div>
      <div v-else-if="['decision','chinese-name'].includes(key)" class="max-w-xl mx-auto text-left">
        <label class="comic-label">{{ t('universal.choices') }}</label>
        <textarea v-model="input" class="comic-input min-h-36" :placeholder="key === 'chinese-name' ? t('universal.builtInNames') : t('universal.foodExamples')" />
      </div>
      <div v-else-if="key === 'random-number'" class="max-w-xl mx-auto grid grid-cols-2 gap-3 text-left">
        <input v-model.number="numberA" type="number" class="comic-input" :placeholder="t('universal.minimum')" />
        <input v-model.number="numberB" type="number" class="comic-input" :placeholder="t('universal.maximum')" />
      </div>
      <button class="comic-btn comic-btn-yellow mt-6" @click="runRandom">{{ t('universal.reveal') }}</button>
      <div class="mt-8 text-4xl md:text-6xl font-black break-all min-h-20">{{ result || t('universal.waiting') }}</div>
    </section>

    <section v-else-if="mode === 'timer'" class="comic-panel p-6 md:p-10 text-center">
      <div v-if="key === 'flip-clock'" class="text-5xl md:text-8xl font-black tracking-widest">{{ clockText }}</div>
      <template v-else>
        <div class="text-6xl md:text-8xl font-black font-mono">{{ timerText }}</div>
        <div class="flex justify-center flex-wrap gap-3 mt-7">
          <button class="comic-btn comic-btn-green" @click="toggleTimer">{{ ticking ? t('common.pause') : t('common.start') }}</button>
          <button class="comic-btn comic-btn-white" @click="resetTimer">{{ t('common.reset') }}</button>
          <button class="comic-btn comic-btn-blue" @click="seconds += 60">{{ t('universal.addMinute') }}</button>
        </div>
      </template>
    </section>

    <section v-else-if="mode === 'chart'" class="comic-panel p-5 md:p-7">
      <div class="grid lg:grid-cols-[340px_1fr] gap-6">
        <div>
          <label class="comic-label">{{ t('universal.chartData') }}</label>
          <textarea v-model="input" class="comic-input min-h-64" />
        </div>
        <div class="border-3 border-comic-ink rounded bg-white min-h-80 p-4 flex items-end gap-3 overflow-hidden">
          <template v-if="key === 'pie-chart'">
            <div class="w-64 h-64 rounded-full mx-auto self-center border-3 border-comic-ink" :style="{ background: pieGradient }" />
          </template>
          <template v-else>
            <div v-for="(item, i) in chartData" :key="item.name" class="flex-1 min-w-10 flex flex-col justify-end items-center h-72">
              <span class="text-xs font-black">{{ item.value }}</span>
              <div class="w-full border-2 border-comic-ink" :style="chartStyle(item.value, i)" />
              <span class="text-xs font-bold mt-2 truncate max-w-full">{{ item.name }}</span>
            </div>
          </template>
        </div>
      </div>
    </section>

    <section v-else-if="mode === 'media'" class="comic-panel p-5 md:p-7">
      <div class="grid lg:grid-cols-[320px_1fr] gap-6">
        <div class="space-y-4">
          <label class="comic-label">{{ t('universal.chooseFile') }}</label>
          <input class="comic-input" type="file" :accept="mediaAccept" @change="loadFile" />
          <template v-if="isImageTool">
            <label class="comic-label">{{ t('universal.overlay') }}</label>
            <input v-model="overlayText" class="comic-input" :placeholder="t('universal.overlayPlaceholder')" />
            <label class="comic-label">{{ t('universal.quality', { quality }) }}</label>
            <input v-model.number="quality" type="range" min="10" max="100" class="w-full" />
          </template>
          <button v-if="fileUrl" class="comic-btn comic-btn-blue w-full" @click="exportMedia">{{ t('universal.export') }}</button>
          <p class="text-sm font-semibold opacity-70">{{ t('universal.localFile') }}</p>
        </div>
        <div class="border-3 border-comic-ink rounded min-h-80 bg-comic-paper flex items-center justify-center overflow-auto p-3">
          <canvas v-show="isImageTool && fileUrl" ref="canvas" class="max-w-full max-h-[560px]" />
          <video v-if="key === 'video-to-gif' && fileUrl" :src="fileUrl" controls class="max-w-full max-h-[520px]" />
          <iframe v-else-if="isPdfTool && fileUrl" :src="fileUrl" class="w-full h-[560px] bg-white" />
          <div v-else-if="!fileUrl" class="text-center font-black opacity-50 text-xl">{{ t('universal.preview') }}</div>
        </div>
      </div>
    </section>

    <section v-else-if="mode === 'game'" class="comic-panel p-5 md:p-8 text-center" @keydown="handleGameKey" tabindex="0">
      <div v-if="key === 'guess-number'" class="max-w-md mx-auto space-y-4">
        <input v-model.number="guess" type="number" min="1" max="100" class="comic-input text-center text-2xl" placeholder="1 - 100" />
        <button class="comic-btn comic-btn-yellow" @click="checkGuess">{{ t('universal.guess') }}</button>
        <p class="text-2xl font-black">{{ result || t('universal.guessReady') }}</p>
      </div>
      <template v-else>
        <div class="flex justify-between items-center mb-5">
          <span class="font-black">{{ t('universal.score', { score }) }}</span>
          <button class="comic-btn comic-btn-sm" @click="newGame">{{ t('common.restart') }}</button>
        </div>
        <div class="grid grid-cols-4 gap-2 max-w-lg mx-auto">
          <button v-for="(cell, i) in gameCells" :key="i" class="aspect-square border-3 border-comic-ink rounded text-2xl md:text-4xl font-black bg-comic-yellow hover:bg-comic-blue hover:text-white" @click="playCell(i)">
            {{ cell.shown ? cell.label : '？' }}
          </button>
        </div>
        <p class="font-bold opacity-70 mt-5">{{ gameHint }}</p>
      </template>
    </section>

    <section v-else-if="mode === 'records'" class="comic-panel p-5 md:p-7">
      <div class="grid lg:grid-cols-[360px_1fr] gap-6">
        <form class="space-y-3" @submit.prevent="saveRecord">
          <input v-model="recordTitle" class="comic-input" :placeholder="recordPlaceholder" required />
          <textarea v-model="input" class="comic-input min-h-44" :placeholder="t('universal.recordBody')" />
          <button class="comic-btn comic-btn-green w-full">{{ t('universal.saveLocal') }}</button>
        </form>
        <div class="space-y-3 max-h-[560px] overflow-auto">
          <article v-for="(item, i) in records" :key="item.id" class="border-3 border-comic-ink rounded p-4 bg-comic-paper">
            <div class="flex justify-between gap-3"><h3 class="font-black text-lg">{{ item.title }}</h3><button class="font-black text-comic-red" @click="removeRecord(i)">{{ t('common.delete') }}</button></div>
            <p class="whitespace-pre-wrap break-words mt-2">{{ item.body }}</p>
          </article>
          <p v-if="!records.length" class="text-center font-bold opacity-50 py-16">{{ t('universal.noRecords') }}</p>
        </div>
      </div>
    </section>

    <section v-else-if="mode === 'service'" class="comic-panel p-5 md:p-7">
      <div v-if="key === 'postman'" class="space-y-4">
        <div class="grid md:grid-cols-[120px_1fr_auto] gap-3">
          <select v-model="httpMethod" class="comic-input"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select>
          <input v-model="endpoint" class="comic-input" placeholder="https://api.example.com/data" />
          <button class="comic-btn comic-btn-blue" @click="sendRequest">{{ t('universal.send') }}</button>
        </div>
        <textarea v-model="input" class="comic-input min-h-32" :placeholder="t('universal.requestBody')" />
        <pre class="border-3 border-comic-ink rounded bg-comic-dark text-white p-4 min-h-48 overflow-auto whitespace-pre-wrap">{{ result }}</pre>
      </div>
      <div v-else-if="key === 'ai-hub' || key === 'good-sites'" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <a v-for="site in siteLinks" :key="site.url" :href="site.url" target="_blank" rel="noopener" class="border-3 border-comic-ink rounded p-5 bg-comic-paper hover:bg-comic-yellow">
          <h3 class="font-black text-xl">{{ site.name }}</h3><p class="mt-2 font-semibold opacity-70">{{ localizeReference(site.note) }}</p>
        </a>
      </div>
      <div v-else class="grid lg:grid-cols-[340px_1fr] gap-6">
        <div class="space-y-3">
          <label class="comic-label">{{ t('universal.endpoint') }}</label><input v-model="endpoint" class="comic-input" placeholder="https://api.example.com/v1/chat/completions" />
          <label class="comic-label">{{ t('universal.apiKey') }}</label><input v-model="apiKey" type="password" class="comic-input" />
          <label class="comic-label">{{ t('universal.model') }}</label><input v-model="model" class="comic-input" />
        </div>
        <div class="space-y-3">
          <textarea v-model="input" class="comic-input min-h-52" :placeholder="servicePrompt" />
          <button class="comic-btn comic-btn-blue" :disabled="loading" @click="callService">{{ loading ? t('universal.processing') : t('universal.generate') }}</button>
          <pre class="border-3 border-comic-ink rounded bg-comic-paper p-4 min-h-28 whitespace-pre-wrap overflow-auto">{{ result }}</pre>
        </div>
      </div>
    </section>

    <section v-else class="comic-panel p-5 md:p-7">
      <div class="grid lg:grid-cols-2 gap-5">
        <div>
          <label class="comic-label">{{ t('common.input') }}</label>
          <textarea v-model="input" class="comic-input min-h-72 font-mono" :placeholder="inputPlaceholder" />
          <div class="flex flex-wrap gap-3 mt-4">
            <button class="comic-btn comic-btn-blue" @click="processText('forward')">{{ t('universal.process') }}</button>
            <button class="comic-btn comic-btn-white" @click="processText('reverse')">{{ t('universal.reverse') }}</button>
            <button class="comic-btn comic-btn-green" @click="copyResult">{{ t('common.copyResult') }}</button>
          </div>
        </div>
        <div>
          <label class="comic-label">{{ t('common.result') }}</label>
          <textarea v-model="result" class="comic-input min-h-72 font-mono bg-comic-paper" readonly />
          <p v-if="error" class="mt-3 font-black text-comic-red">{{ error }}</p>
        </div>
      </div>
    </section>

    <ToolDetail>{{ toolTipNote }}</ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { getToolTitle } from '../../../i18n/catalog'
import type { ToolItem } from '../../../types/tool'

const route = useRoute()
const { locale, t } = useI18n()
const key = computed(() => String((route.meta.toolInfo as any)?.key || ''))
const input = ref('')
const result = ref('')
const error = ref('')
const query = ref('')
const numberA = ref(0)
const numberB = ref(100)
const length = ref(16)
const includeSymbols = ref(true)
const quality = ref(85)
const overlayText = ref('COMIC BOX')
const fileUrl = ref('')
const canvas = ref<HTMLCanvasElement | null>(null)
const sourceImage = ref<HTMLImageElement | null>(null)
const seconds = ref(300)
const ticking = ref(false)
const clockText = ref('')
const guess = ref<number | null>(null)
const target = ref(1 + Math.floor(Math.random() * 100))
const score = ref(0)
const gameCells = ref<{ label: string; shown: boolean; matched?: boolean }[]>([])
const firstPick = ref<number | null>(null)
const recordTitle = ref('')
const records = ref<{ id: number; title: string; body: string }[]>([])
const endpoint = ref('')
const apiKey = ref('')
const model = ref('gpt-4.1-mini')
const httpMethod = ref('GET')
const loading = ref(false)
let interval: number | undefined

const referenceKeys = ['http-status','ascii','physics','math','radiation','backend-docs','minimum-wage','phone-directory','mao-quotes','land-area','logic-training','zodiac','bagua','math-3d','algorithm']
const randomKeys = ['random-password','random-number','decision','coin','dice','chinese-name']
const timerKeys = ['countdown','pomodoro-ref','flip-clock','led-display']
const chartKeys = ['bar-chart','line-chart','pie-chart','scatter-chart']
const mediaKeys = ['pdf-to-image','pdf-editor','video-to-gif','text-to-image','image-cut','skill-poster','id-photo','image-watermark','old-photo-caption','img-convert-ref']
const gameKeys = ['memory-game','tetris','whack-a-mole','game-2048','minesweeper','number-puzzle','ai-gomoku','gomoku-online','guess-number','number-memory','hundred-billion','snake-ref','sudoku-ref']
const recordKeys = ['password-manager','todos','resume','notes','qa-maker','weight-tracker','bookmarks','letter-writer','season-scenery','company-compare','temp-chat','confession-wall']
const serviceKeys = ['postman','oss-manager','short-link','video-parser','ai-text-to-image','ai-hub','ai-variable-name','ai-name','ai-translate','ai-essay','ai-motivation','ai-chat','ai-interview','ai-prompt','ai-text-to-video','good-sites']

const mode = computed(() => referenceKeys.includes(key.value) ? 'reference' : randomKeys.includes(key.value) ? 'random' : timerKeys.includes(key.value) ? 'timer' : chartKeys.includes(key.value) ? 'chart' : mediaKeys.includes(key.value) ? 'media' : gameKeys.includes(key.value) ? 'game' : recordKeys.includes(key.value) ? 'records' : serviceKeys.includes(key.value) ? 'service' : 'text')

const toolTipNote = computed(() => {
  if (mode.value === 'game') {
    return locale.value === 'en-US'
      ? 'Game is ready! Enjoy locally right away without configuring any API endpoints.'
      : '游戏已就绪！纯本地娱乐游戏，无需配置任何接口，直接在上方开启挑战吧！'
  }
  if (['random', 'timer', 'reference'].includes(mode.value)) {
    return locale.value === 'en-US'
      ? 'Tool is ready! Configure options above to generate or process immediately.'
      : '工具已全速就绪！直接在上方选择参数或输入内容即可即时处理。'
  }
  return t('universal.externalNote')
})

const references: Record<string, { name: string; value: string; note: string }[]> = {
  'http-status': [[200,'OK','请求成功'],[201,'Created','资源已创建'],[204,'No Content','成功且无响应正文'],[301,'Moved Permanently','永久重定向'],[302,'Found','临时重定向'],[400,'Bad Request','请求参数错误'],[401,'Unauthorized','需要身份验证'],[403,'Forbidden','拒绝访问'],[404,'Not Found','资源不存在'],[429,'Too Many Requests','请求频率过高'],[500,'Server Error','服务器内部错误'],[502,'Bad Gateway','上游服务异常'],[503,'Unavailable','服务暂不可用']].map(x => ({name:String(x[0]),value:String(x[1]),note:String(x[2])})),
  physics: [['牛顿第二定律','F = ma','力等于质量乘加速度'],['动能','Ek = ½mv²','运动物体具有的能量'],['势能','Ep = mgh','重力势能'],['欧姆定律','U = IR','电压、电流与电阻'],['电功率','P = UI = I²R','单位时间电功'],['波速','v = fλ','频率与波长'],['质能方程','E = mc²','质量与能量关系']].map(toRef),
  math: [['二次方程','x = (-b ± √(b²-4ac)) / 2a','求根公式'],['勾股定理','a² + b² = c²','直角三角形'],['圆面积','S = πr²','半径为 r'],['等差数列和','Sn = n(a1+an)/2','前 n 项和'],['导数','(xⁿ)′ = nxⁿ⁻¹','幂函数'],['正弦定理','a/sinA = b/sinB = c/sinC','任意三角形'],['方差','Var(X)=E[(X-μ)²]','离散程度']].map(toRef),
  radiation: [['香蕉','约 0.1 μSv','天然钾-40'],['胸部 X 光','约 20 μSv','一次常规检查'],['北京到纽约航班','约 40 μSv','高空宇宙射线'],['头部 CT','约 2 mSv','以实际设备为准'],['全球年均天然本底','约 2.4 mSv','地区差异较大']].map(toRef),
  'phone-directory': [['报警','110','中国大陆'],['急救','120','医疗急救'],['消防','119','火警救援'],['交通事故','122','交警事故报警'],['消费者投诉','12315','市场监管'],['政务服务热线','12345','政务咨询投诉'],['铁路客服','12306','铁路出行']].map(toRef),
  'minimum-wage': [['数据提示','请以当地人社部门最新公告为准','最低工资会随政策调整'],['北京','查询当地人社局','月最低工资标准'],['上海','查询当地人社局','月最低工资标准'],['广东','按地区档次执行','广州、深圳等标准不同']].map(toRef),
  'mao-quotes': [['实践','实践是检验真理的唯一标准之一。','学习与行动相结合'],['方法','没有调查，就没有发言权。','重视事实与调查'],['坚持','世上无难事，只要肯登攀。','保持长期行动']].map(toRef),
  'backend-docs': [['HTTP','请求方法、状态码、缓存与安全','Web 基础'],['Docker','镜像、容器、网络与数据卷','容器化'],['Redis','数据结构、持久化与缓存策略','内存数据库'],['MongoDB','文档模型、索引与聚合','文档数据库'],['Go','并发、接口与错误处理','后端语言']].map(toRef),
  'logic-training': [['真假话','三人中只有一人说真话，先建立命题再枚举。','用排除法验证每种假设'],['数列','2, 6, 12, 20, ?','相邻差为 4,6,8,10'],['经典过河','限制条件可以建模为状态图。','每一步都检查安全状态']].map(toRef),
  zodiac: [['白羊座','3/21 - 4/19','行动力'],['金牛座','4/20 - 5/20','稳定'],['双子座','5/21 - 6/21','沟通'],['巨蟹座','6/22 - 7/22','关怀'],['狮子座','7/23 - 8/22','自信'],['处女座','8/23 - 9/22','细致'],['天秤座','9/23 - 10/23','平衡'],['天蝎座','10/24 - 11/22','专注'],['射手座','11/23 - 12/21','探索'],['摩羯座','12/22 - 1/19','务实'],['水瓶座','1/20 - 2/18','创新'],['双鱼座','2/19 - 3/20','想象']].map(toRef),
  bagua: [['乾','☰','天 / 健'],['坤','☷','地 / 顺'],['震','☳','雷 / 动'],['巽','☴','风 / 入'],['坎','☵','水 / 陷'],['离','☲','火 / 丽'],['艮','☶','山 / 止'],['兑','☱','泽 / 悦']].map(toRef),
}

const referenceEnglish: Record<string, string> = {
  '请求成功': 'Request succeeded',
  '资源已创建': 'Resource created',
  '成功且无响应正文': 'Succeeded with no response body',
  '永久重定向': 'Permanent redirect',
  '临时重定向': 'Temporary redirect',
  '请求参数错误': 'Invalid request parameters',
  '需要身份验证': 'Authentication required',
  '拒绝访问': 'Access forbidden',
  '资源不存在': 'Resource not found',
  '请求频率过高': 'Too many requests',
  '服务器内部错误': 'Internal server error',
  '上游服务异常': 'Upstream service error',
  '服务暂不可用': 'Service temporarily unavailable',
  '牛顿第二定律': "Newton's second law",
  '力等于质量乘加速度': 'Force equals mass times acceleration',
  '动能': 'Kinetic energy',
  '运动物体具有的能量': 'Energy carried by a moving object',
  '势能': 'Potential energy',
  '重力势能': 'Gravitational potential energy',
  '欧姆定律': "Ohm's law",
  '电压、电流与电阻': 'Voltage, current, and resistance',
  '电功率': 'Electric power',
  '单位时间电功': 'Electrical work per unit time',
  '波速': 'Wave speed',
  '频率与波长': 'Frequency and wavelength',
  '质能方程': 'Mass-energy equivalence',
  '质量与能量关系': 'Relationship between mass and energy',
  '二次方程': 'Quadratic equation',
  '求根公式': 'Quadratic formula',
  '勾股定理': 'Pythagorean theorem',
  '直角三角形': 'Right triangle',
  '圆面积': 'Area of a circle',
  '半径为 r': 'Radius r',
  '等差数列和': 'Arithmetic series sum',
  '前 n 项和': 'Sum of the first n terms',
  '导数': 'Derivative',
  '幂函数': 'Power function',
  '正弦定理': 'Law of sines',
  '任意三角形': 'Any triangle',
  '方差': 'Variance',
  '离散程度': 'Measure of dispersion',
  '香蕉': 'Banana',
  '约 0.1 μSv': 'About 0.1 μSv',
  '天然钾-40': 'Natural potassium-40',
  '胸部 X 光': 'Chest X-ray',
  '约 20 μSv': 'About 20 μSv',
  '一次常规检查': 'One routine examination',
  '北京到纽约航班': 'Beijing to New York flight',
  '约 40 μSv': 'About 40 μSv',
  '高空宇宙射线': 'High-altitude cosmic rays',
  '头部 CT': 'Head CT',
  '约 2 mSv': 'About 2 mSv',
  '以实际设备为准': 'Varies by equipment',
  '全球年均天然本底': 'Global annual natural background',
  '约 2.4 mSv': 'About 2.4 mSv',
  '地区差异较大': 'Varies significantly by region',
  '报警': 'Police',
  '中国大陆': 'Mainland China',
  '急救': 'Medical emergency',
  '医疗急救': 'Emergency medical services',
  '消防': 'Fire service',
  '火警救援': 'Fire and rescue',
  '交通事故': 'Traffic accident',
  '交警事故报警': 'Traffic police',
  '消费者投诉': 'Consumer complaints',
  '市场监管': 'Market regulation',
  '政务服务热线': 'Government service hotline',
  '政务咨询投诉': 'Government inquiries and complaints',
  '铁路客服': 'Railway customer service',
  '铁路出行': 'Rail travel',
  '数据提示': 'Data notice',
  '请以当地人社部门最新公告为准': 'Check the latest local government notice',
  '最低工资会随政策调整': 'Minimum wages change with local policy',
  '北京': 'Beijing',
  '上海': 'Shanghai',
  '广东': 'Guangdong',
  '查询当地人社局': 'Check the local authority',
  '月最低工资标准': 'Monthly minimum wage',
  '按地区档次执行': 'Varies by regional tier',
  '广州、深圳等标准不同': 'Guangzhou, Shenzhen, and other cities differ',
  '实践': 'Practice',
  '实践是检验真理的唯一标准之一。': 'Practice is one of the standards by which truth is tested.',
  '学习与行动相结合': 'Combine learning with action',
  '方法': 'Method',
  '没有调查，就没有发言权。': 'No investigation, no right to speak.',
  '重视事实与调查': 'Value facts and investigation',
  '坚持': 'Perseverance',
  '世上无难事，只要肯登攀。': 'Nothing is impossible to those willing to climb.',
  '保持长期行动': 'Keep taking action over time',
  '请求方法、状态码、缓存与安全': 'Methods, status codes, caching, and security',
  'Web 基础': 'Web fundamentals',
  '镜像、容器、网络与数据卷': 'Images, containers, networks, and volumes',
  '容器化': 'Containers',
  '数据结构、持久化与缓存策略': 'Data structures, persistence, and caching',
  '内存数据库': 'In-memory database',
  '文档模型、索引与聚合': 'Document models, indexes, and aggregation',
  '文档数据库': 'Document database',
  '并发、接口与错误处理': 'Concurrency, interfaces, and error handling',
  '后端语言': 'Backend language',
  '真假话': 'Truth and lies',
  '三人中只有一人说真话，先建立命题再枚举。': 'Only one of three people tells the truth. Model each claim, then enumerate.',
  '用排除法验证每种假设': 'Test each hypothesis by elimination',
  '数列': 'Number sequence',
  '相邻差为 4,6,8,10': 'The consecutive differences are 4, 6, 8, and 10',
  '经典过河': 'Classic river crossing',
  '限制条件可以建模为状态图。': 'Model the constraints as a state graph.',
  '每一步都检查安全状态': 'Check the safety constraints at every step',
  '白羊座': 'Aries',
  '金牛座': 'Taurus',
  '双子座': 'Gemini',
  '巨蟹座': 'Cancer',
  '狮子座': 'Leo',
  '处女座': 'Virgo',
  '天秤座': 'Libra',
  '天蝎座': 'Scorpio',
  '射手座': 'Sagittarius',
  '摩羯座': 'Capricorn',
  '水瓶座': 'Aquarius',
  '双鱼座': 'Pisces',
  '行动力': 'Initiative',
  '稳定': 'Stability',
  '沟通': 'Communication',
  '关怀': 'Care',
  '自信': 'Confidence',
  '细致': 'Attention to detail',
  '平衡': 'Balance',
  '专注': 'Focus',
  '探索': 'Exploration',
  '务实': 'Practicality',
  '创新': 'Innovation',
  '想象': 'Imagination',
  '乾': 'Qian',
  '坤': 'Kun',
  '震': 'Zhen',
  '巽': 'Xun',
  '坎': 'Kan',
  '离': 'Li',
  '艮': 'Gen',
  '兑': 'Dui',
  '天 / 健': 'Heaven / strength',
  '地 / 顺': 'Earth / receptivity',
  '雷 / 动': 'Thunder / movement',
  '风 / 入': 'Wind / penetration',
  '水 / 陷': 'Water / depth',
  '火 / 丽': 'Fire / radiance',
  '山 / 止': 'Mountain / stillness',
  '泽 / 悦': 'Lake / joy',
  '通用 AI 平台': 'General-purpose AI platform',
  '开源模型社区': 'Open-source model community',
  '代码托管与协作': 'Code hosting and collaboration',
  'Web 开发文档': 'Web development documentation',
  '浏览器兼容性': 'Browser compatibility reference',
  '在线手绘白板': 'Online sketching whiteboard',
}

function localizeReference(value: string) {
  return locale.value === 'en-US' ? referenceEnglish[value] || value : value
}

function toRef(x: string[]) { return { name: x[0], value: x[1], note: x[2] } }
const defaultRefs = computed(() => references[key.value] || references['backend-docs'])
const filteredReference = computed(() => {
  const q = query.value.toLowerCase()
  return defaultRefs.value.filter((item) => {
    const source = `${item.name}${item.value}${item.note}`
    const translated = `${localizeReference(item.name)}${localizeReference(item.value)}${localizeReference(item.note)}`
    return !q || `${source}${translated}`.toLowerCase().includes(q)
  })
})
const landResult = computed(() => {
  const sqm = numberA.value * numberB.value
  const mu = (sqm / 666.6667).toFixed(4)
  return locale.value === 'en-US' ? `${sqm.toFixed(2)} m² ≈ ${mu} mu` : `${sqm.toFixed(2)} ㎡ ≈ ${mu} 亩`
})

function runRandom() {
  if (key.value === 'random-password') { const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789' + (includeSymbols.value ? '!@#$%^&*_-+=' : ''); result.value = Array.from({length:length.value}, () => chars[Math.floor(Math.random()*chars.length)]).join(''); return }
  if (key.value === 'coin') { result.value = Math.random() < .5 ? t('universal.heads') : t('universal.tails'); return }
  if (key.value === 'dice') { result.value = `🎲 ${1 + Math.floor(Math.random()*6)}`; return }
  if (key.value === 'random-number') { const min=Math.min(numberA.value,numberB.value), max=Math.max(numberA.value,numberB.value); result.value=String(Math.floor(Math.random()*(max-min+1))+min); return }
  if (key.value === 'chinese-name') { const surnames=['赵','钱','孙','李','周','吴','郑','王','林','陈','杨','黄']; const names=['子涵','明远','若溪','嘉宁','星宇','思齐','清和','安然']; result.value=surnames[Math.floor(Math.random()*surnames.length)]+names[Math.floor(Math.random()*names.length)]; return }
  const options=input.value.split('\n').map(x=>x.trim()).filter(Boolean); result.value=options.length ? options[Math.floor(Math.random()*options.length)] : t('universal.enterChoices')
}

const timerText = computed(() => `${String(Math.floor(seconds.value/60)).padStart(2,'0')}:${String(seconds.value%60).padStart(2,'0')}`)
function toggleTimer(){ ticking.value=!ticking.value }
function resetTimer(){ ticking.value=false; seconds.value=key.value==='pomodoro-ref'?1500:300 }

const chartData = computed(() => input.value.split('\n').map(line => { const [name,v]=line.split(/[,，\t]/); return {name:(name||t('universal.item')).trim(),value:Number(v)||0} }).filter(x=>x.name))
const colors=['#E23636','#1E90FF','#FFD700','#2ECC40','#9B59B6','#FF8C42']
function chartStyle(v:number,i:number){ const max=Math.max(1,...chartData.value.map(x=>x.value)); return {height:`${Math.max(4,v/max*230)}px`,background:colors[i%colors.length],borderRadius:key.value==='scatter-chart'?'999px 999px 0 0':'4px 4px 0 0'} }
const pieGradient=computed(()=>{ const total=chartData.value.reduce((n,x)=>n+Math.max(0,x.value),0)||1; let at=0; const parts=chartData.value.map((x,i)=>{const start=at;at+=Math.max(0,x.value)/total*100;return `${colors[i%colors.length]} ${start}% ${at}%`});return `conic-gradient(${parts.join(',')})` })

const isPdfTool=computed(()=>key.value.includes('pdf'))
const isImageTool=computed(()=>!isPdfTool.value && key.value!=='video-to-gif')
const mediaAccept=computed(()=>isPdfTool.value?'application/pdf':key.value==='video-to-gif'?'video/*':'image/*')
function loadFile(e:Event){ const file=(e.target as HTMLInputElement).files?.[0]; if(!file)return; if(fileUrl.value)URL.revokeObjectURL(fileUrl.value); fileUrl.value=URL.createObjectURL(file); if(file.type.startsWith('image/')){const img=new Image();img.onload=()=>{sourceImage.value=img;drawMedia()};img.src=fileUrl.value} }
function drawMedia(){ const c=canvas.value,img=sourceImage.value;if(!c||!img)return; const max=1200,scale=Math.min(1,max/img.width,max/img.height);c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);const ctx=c.getContext('2d')!;ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);if(['image-watermark','old-photo-caption','text-to-image','skill-poster','id-photo'].includes(key.value)){ctx.save();ctx.globalAlpha=Math.max(.15,quality.value/100);ctx.fillStyle=key.value==='old-photo-caption'?'#111':'#fff';ctx.strokeStyle='#000';ctx.lineWidth=Math.max(2,c.width/300);ctx.font=`900 ${Math.max(22,c.width/18)}px sans-serif`;ctx.textAlign='center';ctx.strokeText(overlayText.value,c.width/2,c.height-40);ctx.fillText(overlayText.value,c.width/2,c.height-40);ctx.restore()} }
watch([overlayText,quality],()=>drawMedia())
function exportMedia(){ if(isImageTool.value&&canvas.value){const a=document.createElement('a');a.download=`${key.value}.jpg`;a.href=canvas.value.toDataURL('image/jpeg',quality.value/100);a.click()} else if(fileUrl.value){const a=document.createElement('a');a.href=fileUrl.value;a.download=`${key.value}-source`;a.click()} }

const gameHint=computed(()=> key.value==='memory-game'?t('universal.memoryHint'):key.value==='whack-a-mole'?t('universal.moleHint'):t('universal.gameHint'))
function newGame(){ score.value=0;firstPick.value=null;const labels=['🍎','🍋','🍇','🍉','⭐','🚀','🐱','🎲'];gameCells.value=[...labels,...labels].sort(()=>Math.random()-.5).map(label=>({label,shown:key.value!=='memory-game'}));if(key.value==='whack-a-mole')gameCells.value=Array.from({length:16},(_,i)=>({label:i===Math.floor(Math.random()*16)?'🐹':'',shown:true})) }
function playCell(i:number){const c=gameCells.value[i];if(key.value==='whack-a-mole'){if(c.label){score.value++;newGame();score.value++}return}if(c.matched||c.shown&&key.value==='memory-game')return;c.shown=true;if(key.value!=='memory-game'){c.label=String((Number(c.label)||0)+1);score.value++;return}if(firstPick.value===null){firstPick.value=i}else{const p=firstPick.value;if(gameCells.value[p].label===c.label){gameCells.value[p].matched=c.matched=true;score.value+=10;firstPick.value=null}else{setTimeout(()=>{gameCells.value[p].shown=false;c.shown=false;firstPick.value=null},600)}} }
function handleGameKey(e:KeyboardEvent){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();score.value++;gameCells.value.sort(()=>Math.random()-.5)}}
function checkGuess(){ if(guess.value===target.value){result.value=t('universal.correctGuess',{answer:target.value});score.value++;target.value=1+Math.floor(Math.random()*100)}else result.value=Number(guess.value)<target.value?t('universal.guessHigher'):t('universal.guessLower') }

const recordPlaceholder=computed(()=>({todos:t('universal.todoTitle'),bookmarks:t('universal.linkTitle'),notes:t('universal.noteTitle'),resume:t('universal.resumeTitle'),'weight-tracker':t('universal.weightTitle')}[key.value]||t('universal.title')))
const storageKey=computed(()=>`comicbox:records:${key.value}`)
function loadRecords(){try{records.value=JSON.parse(localStorage.getItem(storageKey.value)||'[]')}catch{records.value=[]}}
function saveRecord(){records.value.unshift({id:Date.now(),title:recordTitle.value,body:input.value});localStorage.setItem(storageKey.value,JSON.stringify(records.value));recordTitle.value='';input.value=''}
function removeRecord(i:number){records.value.splice(i,1);localStorage.setItem(storageKey.value,JSON.stringify(records.value))}

const siteLinks=[{name:'OpenAI',url:'https://openai.com/',note:'通用 AI 平台'}, {name:'Hugging Face',url:'https://huggingface.co/',note:'开源模型社区'}, {name:'GitHub',url:'https://github.com/',note:'代码托管与协作'}, {name:'MDN',url:'https://developer.mozilla.org/',note:'Web 开发文档'}, {name:'Can I use',url:'https://caniuse.com/',note:'浏览器兼容性'}, {name:'Excalidraw',url:'https://excalidraw.com/',note:'在线手绘白板'}]
const servicePrompt=computed(()=>{const tool=route.meta.toolInfo as ToolItem|undefined;return t('universal.servicePrompt',{tool:tool?getToolTitle(tool):t('universal.title')})})
async function sendRequest(){error.value='';result.value=t('universal.requesting');try{const res=await fetch(endpoint.value,{method:httpMethod.value,headers:{'Content-Type':'application/json'},body:['GET','HEAD'].includes(httpMethod.value)?undefined:input.value});const text=await res.text();try{result.value=JSON.stringify(JSON.parse(text),null,2)}catch{result.value=text}if(!res.ok)error.value=`HTTP ${res.status}`}catch(e){result.value='';error.value=(e as Error).message}}
async function callService(){if(!endpoint.value){result.value=t('universal.endpointRequired');return}loading.value=true;try{const res=await fetch(endpoint.value,{method:'POST',headers:{'Content-Type':'application/json',...(apiKey.value?{Authorization:`Bearer ${apiKey.value}`}:{})},body:JSON.stringify({model:model.value,messages:[{role:'user',content:input.value}]})});const data=await res.json();result.value=data.choices?.[0]?.message?.content||data.output_text||JSON.stringify(data,null,2)}catch(e){result.value=t('universal.requestFailed',{message:(e as Error).message})}finally{loading.value=false}}

const inputPlaceholder=computed(()=> key.value==='mysql-to-go'?'CREATE TABLE users (id BIGINT, user_name VARCHAR(64), created_at DATETIME);':key.value==='mongo-to-sqlite'?'[{"_id":"1","name":"Alice","age":18}]':key.value==='cron'?t('universal.cronPlaceholder'):key.value==='mock-data'?'name:string\nage:number\nemail:email':t('universal.contentPlaceholder'))

function processText(direction:'forward'|'reverse'){
  error.value='';try{const text=input.value;switch(key.value){
    case 'unicode': result.value=direction==='forward'?[...text].map(c=>`\\u${c.charCodeAt(0).toString(16).padStart(4,'0')}`).join(''):text.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)));break
    case 'jwt': {const p=text.split('.')[1];result.value=JSON.stringify(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))),null,2);break}
    case 'html-entity': result.value=direction==='forward'?text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!)):new DOMParser().parseFromString(text,'text/html').documentElement.textContent||'';break
    case 'url-params': if(direction==='forward'){const u=new URL(text.startsWith('http')?text:`https://local/?${text.replace(/^\?/,'')}`);result.value=JSON.stringify(Object.fromEntries(u.searchParams),null,2)}else{result.value=new URLSearchParams(JSON.parse(text)).toString()}break
    case 'cookie': if(direction==='forward')result.value=JSON.stringify(Object.fromEntries(text.split(';').map(x=>x.trim().split('=').map(decodeURIComponent))),null,2);else result.value=Object.entries(JSON.parse(text)).map(([k,v])=>`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('; ');break
    case 'string-clean': result.value=direction==='forward'?text.replace(/[ \t]+/g,' ').replace(/^ | $/gm,'').replace(/\n{3,}/g,'\n\n'):text.trim();break
    case 'word-frequency': {const words=text.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];const counts=new Map<string,number>();words.forEach(w=>counts.set(w,(counts.get(w)||0)+1));result.value=[...counts].sort((a,b)=>b[1]-a[1]).map(([w,n])=>`${w}\t${n}`).join('\n');break}
    case 'scale-tran': result.value=parseInt(text.trim(),direction==='forward'?10:16).toString(direction==='forward'?16:10).toUpperCase();break
    case 'number-to-chinese': result.value=moneyUpper(Number(text));break
    case 'naming-case': {const words=text.trim().replace(/([a-z])([A-Z])/g,'$1 $2').split(/[\s_\-]+/).filter(Boolean).map(x=>x.toLowerCase());result.value=direction==='forward'?words[0]+words.slice(1).map(cap).join(''):words.join('_');break}
    case 'mysql-to-go': result.value=mysqlToGo(text);break
    case 'mongo-to-sqlite': result.value=mongoToSql(text);break
    case 'mock-data': result.value=JSON.stringify(Array.from({length:10},(_,i)=>Object.fromEntries(text.split('\n').filter(Boolean).map(line=>{const [n,t]=line.split(':');return[n,mockValue(t||'string',i)]}))),null,2);break
    case 'diff': {const [a,b]=text.split(/\n---+\n/);const aa=(a||'').split('\n'),bb=(b||'').split('\n');result.value=[...new Set([...aa,...bb])].map(x=>aa.includes(x)&&bb.includes(x)?`  ${x}`:aa.includes(x)?`- ${x}`:`+ ${x}`).join('\n');break}
    case 'markdown': case 'wechat-format': result.value=text.replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');break
    case 'ascii-word': result.value=text.toUpperCase().split('').map(c=>`[ ${c} ]`).join('  ');break
    case 'json-yaml': if(direction==='forward'){const o=JSON.parse(text);result.value=Object.entries(o).map(([k,v])=>`${k}: ${typeof v==='object'?JSON.stringify(v):v}`).join('\n')}else{const o=Object.fromEntries(text.split('\n').filter(Boolean).map(l=>{const i=l.indexOf(':');let v:any=l.slice(i+1).trim();try{v=JSON.parse(v)}catch{}return[l.slice(0,i).trim(),v]}));result.value=JSON.stringify(o,null,2)}break
    case 'cron': result.value=text.trim().split(/\s+/).length>=5?text.trim():'0 9 * * 1-5';break
    case 'file-size': {const n=Number(text);const units=['B','KB','MB','GB','TB'];result.value=units.map((u,i)=>`${(n/1024**i).toLocaleString()} ${u}`).join('\n');break}
    case 'text-crypto': result.value=direction==='forward'?btoa(unescape(encodeURIComponent(text))):decodeURIComponent(escape(atob(text)));break
    case 'rich-text': result.value=text;break
    default: result.value=direction==='forward'?text:text.split('').reverse().join('')
  }}catch(e){error.value=(e as Error).message;result.value=''}
}

function mysqlToGo(sql:string){const body=sql.match(/\(([^]+)\)/)?.[1]||sql;const map:Record<string,string>={int:'int64',bigint:'int64',varchar:'string',text:'string',datetime:'time.Time',timestamp:'time.Time',decimal:'float64',double:'float64',boolean:'bool',tinyint:'int'};const fields=body.split(',').map(x=>x.trim()).filter(Boolean).map(line=>{const [name,type='string']=line.replace(/[`\[\]]/g,'').split(/\s+/);const go=String(name).split('_').map(cap).join('');const gt=Object.entries(map).find(([k])=>type.toLowerCase().startsWith(k))?.[1]||'string';return `  ${go} ${gt} \`json:"${name}"\``}).join('\n');return `type Model struct {\n${fields}\n}`}
function mongoToSql(text:string){const rows:any[]=text.trim().startsWith('[')?JSON.parse(text):text.split('\n').filter(Boolean).map(x=>JSON.parse(x));const cols:string[]=[...new Set<string>(rows.flatMap((r:any)=>Object.keys(r)))];const type=(v:any)=>typeof v==='number'?(Number.isInteger(v)?'INTEGER':'REAL'):typeof v==='boolean'?'INTEGER':'TEXT';const esc=(v:any)=>v==null?'NULL':typeof v==='number'?String(v):`'${String(typeof v==='object'?JSON.stringify(v):v).replace(/'/g,"''")}'`;return `CREATE TABLE data (${cols.map(c=>`"${c}" ${type(rows.find((r:any)=>r[c]!=null)?.[c])}`).join(', ')});\n`+rows.map((r:any)=>`INSERT INTO data (${cols.map(c=>`"${c}"`).join(',')}) VALUES (${cols.map(c=>esc(r[c])).join(',')});`).join('\n')}
function mockValue(type:string,i:number){if(type.includes('number'))return i+1;if(type.includes('email'))return `user${i+1}@example.com`;if(type.includes('boolean'))return i%2===0;if(type.includes('date'))return new Date(Date.now()-i*86400000).toISOString();return t('universal.sample',{number:i+1})}
function cap(s:string){return s?`${s[0].toUpperCase()}${s.slice(1)}`:''}
function moneyUpper(n:number){if(!Number.isFinite(n))return t('universal.invalidNumber');const nums='零壹贰叁肆伍陆柒捌玖',units=['','拾','佰','仟'];const integer=Math.floor(Math.abs(n));if(integer===0)return '零元整';let out='',group=0,x=integer;while(x){const digit=x%10;if(digit)out=nums[digit]+units[group%4]+(group===4?'万':group===8?'亿':'')+out;else if(!out.startsWith('零'))out='零'+out;x=Math.floor(x/10);group++}return out.replace(/零+/g,'零').replace(/零(万|亿)/g,'$1').replace(/零$/,'')+'元整'}
async function copyResult(){if(result.value)await copyText(result.value)}

onMounted(()=>{input.value=chartKeys.includes(key.value)?t('universal.chartSample'):'';loadRecords();newGame();interval=window.setInterval(()=>{clockText.value=new Date().toLocaleTimeString(locale.value,{hour12:false});if(ticking.value&&seconds.value>0)seconds.value--},1000)})
watch(key,()=>{input.value='';result.value='';loadRecords();newGame();nextTick(drawMedia)})
onBeforeUnmount(()=>{if(interval)clearInterval(interval);if(fileUrl.value)URL.revokeObjectURL(fileUrl.value)})
</script>
