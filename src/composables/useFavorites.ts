import { ref, watch } from 'vue'

const FAV_KEY = 'comicbox:favorites'
const RECENT_KEY = 'comicbox:recent'

// 全局单例，跨组件共享
const favorites = ref<string[]>(load(FAV_KEY))
const recent = ref<string[]>(load(RECENT_KEY))

function load(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function persist(key: string, val: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {
    /* 隐私模式等忽略 */
  }
}

watch(favorites, (v) => persist(FAV_KEY, v), { deep: true })
watch(recent, (v) => persist(RECENT_KEY, v), { deep: true })

export function useFavorites() {
  function isFav(key: string) {
    return favorites.value.includes(key)
  }

  function toggleFav(key: string) {
    const i = favorites.value.indexOf(key)
    if (i >= 0) favorites.value.splice(i, 1)
    else favorites.value.unshift(key)
  }

  function addRecent(key: string) {
    const i = recent.value.indexOf(key)
    if (i >= 0) recent.value.splice(i, 1)
    recent.value.unshift(key)
    if (recent.value.length > 8) recent.value.length = 8
  }

  function clearRecent() {
    recent.value = []
  }

  return { favorites, recent, isFav, toggleFav, addRecent, clearRecent }
}
