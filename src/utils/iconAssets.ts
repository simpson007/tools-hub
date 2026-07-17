const assetBase = import.meta.env.BASE_URL

function iconUrl(path: string) {
  return `${assetBase}icons/${path}.webp`
}

export function toolIconUrl(category: string, key: string) {
  return iconUrl(`${category}/${key}`)
}

export function categoryIconUrl(key: string) {
  return iconUrl(`categories/category-${key}`)
}

export const brandIcons = {
  mark: iconUrl('brand/brand-mark'),
  emptyState: iconUrl('brand/empty-state'),
  assistant: iconUrl('brand/assistant'),
} as const
