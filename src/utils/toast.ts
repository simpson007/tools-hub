export type ToastType = 'success' | 'error' | 'info'

export interface ToastDetail {
  message: string
  type: ToastType
}

export function showToast(message: string, type: ToastType = 'info') {
  window.dispatchEvent(new CustomEvent<ToastDetail>('comicbox:toast', {
    detail: { message, type },
  }))
}
