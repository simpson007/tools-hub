export interface ToolItem {
  key: string                  // 路由和唯一标识，例如 'word-count'
  title: string                // 工具名称，例如 '字数统计'
  desc: string                 // 简短的一句话描述（在卡片气泡内显示）
  icon: string                 // 工具图标，建议使用 emoji
  category: string             // 所属分类 key
  component: () => Promise<any> // 懒加载 Vue 组件
  badge?: 'NEW' | 'HOT'        // 可选角标，用于展示爆炸标签
}

export interface Category {
  key: string                  // 分类唯一标识，例如 'text'
  title: string                // 分类名称，例如 '文本工具'
  icon: string                 // 分类图标，例如 '✍️'
}
