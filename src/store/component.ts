import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useComponentStore = defineStore('component', () => {
  const searchQuery = ref('')
  const isSidebarOpen = ref(false)
  const activeCategory = ref('')

  function toggleSidebar() {
    isSidebarOpen.value = !isSidebarOpen.value
  }

  function setSidebar(val: boolean) {
    isSidebarOpen.value = val
  }

  return {
    searchQuery,
    isSidebarOpen,
    activeCategory,
    toggleSidebar,
    setSidebar
  }
})
