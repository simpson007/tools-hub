import { showToast } from './toast'

// 复制到剪贴板：优先使用 Clipboard API，不支持时降级到 execCommand
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      showToast('复制成功！', 'success')
      return true
    }
  } catch (e) {
    // 继续走降级方案
  }
  // 降级方案
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    showToast(ok ? '复制成功！' : '复制失败，请手动复制', ok ? 'success' : 'error')
    return ok
  } catch (e) {
    showToast('复制失败，请手动复制', 'error')
    return false
  }
}
