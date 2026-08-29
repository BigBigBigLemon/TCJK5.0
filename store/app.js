import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getBannerList, getCategoryList } from '@/api/home'

export const useAppStore = defineStore('app', () => {
  const banners = ref([])
  const categories = ref([])
  const loading = ref(false)
  const version = ref('1.0.0')

  async function loadHomeData() {
    loading.value = true
    try {
      const [bannerData, categoryData] = await Promise.all([
        getBannerList(),
        getCategoryList()
      ])
      banners.value = bannerData || []
      categories.value = categoryData || []
    } catch (e) {
      console.error('loadHomeData error:', e)
    } finally {
      loading.value = false
    }
  }

  return {
    banners,
    categories,
    loading,
    version,
    loadHomeData
  }
})
