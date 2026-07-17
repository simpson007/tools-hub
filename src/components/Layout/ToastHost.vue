<template>
  <Teleport to="body">
    <div class="comic-toast-stack" aria-live="polite" aria-atomic="true">
      <TransitionGroup name="comic-toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="comic-toast-card"
          :class="`comic-toast-${toast.type}`"
          role="status"
        >
          <span class="comic-toast-icon">{{ icons[toast.type] }}</span>
          <div>
            <strong>{{ toast.type === 'success' ? 'NICE!' : toast.type === 'error' ? 'OOPS!' : 'HEY!' }}</strong>
            <p>{{ toast.message }}</p>
          </div>
          <span class="comic-toast-burst">{{ toast.type === 'success' ? '✓' : '!' }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { ToastDetail, ToastType } from '../../utils/toast'

interface ToastItem extends ToastDetail { id: number }

const toasts = ref<ToastItem[]>([])
const icons: Record<ToastType, string> = { success: '📋', error: '💥', info: '💡' }
let nextId = 0
const timers = new Map<number, number>()

function remove(id: number) {
  toasts.value = toasts.value.filter(item => item.id !== id)
  const timer = timers.get(id)
  if (timer) window.clearTimeout(timer)
  timers.delete(id)
}

function handleToast(event: Event) {
  const detail = (event as CustomEvent<ToastDetail>).detail
  if (!detail?.message) return
  const id = ++nextId
  toasts.value.push({ id, message: detail.message, type: detail.type || 'info' })
  if (toasts.value.length > 3) remove(toasts.value[0].id)
  timers.set(id, window.setTimeout(() => remove(id), 2200))
}

onMounted(() => window.addEventListener('comicbox:toast', handleToast))
onBeforeUnmount(() => {
  window.removeEventListener('comicbox:toast', handleToast)
  timers.forEach(timer => window.clearTimeout(timer))
})
</script>

<style scoped>
.comic-toast-stack {
  position: fixed;
  top: 94px;
  right: 22px;
  z-index: 9999;
  display: grid;
  gap: 12px;
  width: min(360px, calc(100vw - 32px));
  pointer-events: none;
}

.comic-toast-card {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  color: #000;
  background: #fff;
  border: 4px solid #000;
  border-radius: 10px;
  box-shadow: 6px 6px 0 #000;
  transform: rotate(-1deg);
  overflow: hidden;
}

.comic-toast-card::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: .12;
  background-image: radial-gradient(#000 1px, transparent 1px);
  background-size: 7px 7px;
  pointer-events: none;
}

.comic-toast-success { background: #ffd700; }
.comic-toast-error { background: #e23636; color: #fff; }
.comic-toast-info { background: #1e90ff; color: #fff; }
.comic-toast-icon { font-size: 28px; filter: drop-shadow(2px 2px 0 rgba(0,0,0,.22)); }
.comic-toast-card strong { position: relative; z-index: 1; display: block; font-family: 'Bangers', sans-serif; font-size: 20px; letter-spacing: .08em; line-height: 1; }
.comic-toast-card p { position: relative; z-index: 1; margin-top: 3px; font-size: 13px; font-weight: 900; }
.comic-toast-burst { position: relative; z-index: 1; display: grid; place-items: center; width: 30px; height: 30px; border: 3px solid #000; border-radius: 50%; background: #fff; color: #000; font-size: 18px; font-weight: 1000; }

.comic-toast-enter-active,
.comic-toast-leave-active { transition: opacity .22s ease, transform .28s cubic-bezier(.18,.9,.28,1.3); }
.comic-toast-enter-from { opacity: 0; transform: translateX(45px) rotate(4deg) scale(.85); }
.comic-toast-leave-to { opacity: 0; transform: translateX(35px) scale(.9); }

@media (max-width: 640px) {
  .comic-toast-stack { top: 78px; right: 16px; }
}
</style>
