import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getHomepageData } from '@/api/homepage'

export const useHomepageStore = defineStore('homepage', () => {
  const data = ref(null)

  const fetchData = async (params) => {
    const res = await getHomepageData(params)
    data.value = res
    return res
  }

  return { data, fetchData }
})
