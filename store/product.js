import { defineStore } from 'pinia'
import { ref } from 'vue'
import { searchProductByCategory, getProductDetail, getRelevanceProducts, getRecommendProducts, getRecommendProductDetail, searchProduct, getSuggestKeyword, getProductDetailWithMember } from '@/api/product'
import { getBrandStock } from '@/api/init'

export const useProductStore = defineStore('product', () => {
  const productList = ref([])
  const productDetail = ref({})
  const relevanceList = ref([])
  const recommendList = ref([])
  const recommendDetail = ref({})
  const suggestKeywords = ref([])
  const brandStock = ref({})
  const categoryId = ref(null)

  async function fetchProductList(data) {
    const res = await searchProductByCategory(data)
    const list = (res || []).map(item => {
      item.brandsFilter = (item.brands || []).flatMap(brand => {
        const subs = brand.sub?.length ? brand.sub : [brand]
        if (brand.id === '-400' && brand.sub?.length) {
          subs.push({ border: true })
        }
        return subs
      })
      return item
    })
    productList.value = list
    return res
  }

  async function fetchDetail(data) {
    const res = await getProductDetail(data)
    productDetail.value = res || {}
    return res
  }

  async function fetchDetailWithMember(data) {
    const res = await getProductDetailWithMember(data)
    productDetail.value = res || {}
    return res
  }

  async function fetchRelevance(data) {
    const res = await getRelevanceProducts(data)
    relevanceList.value = res || []
    return res
  }

  async function fetchRecommend(data) {
    const res = await getRecommendProducts(data)
    recommendList.value = res || []
    return res
  }

  async function fetchRecommendDetail(data) {
    const res = await getRecommendProductDetail(data)
    recommendDetail.value = res || {}
    return res
  }

  async function fetchSuggestKeyword(data) {
    const res = await getSuggestKeyword(data)
    suggestKeywords.value = res || []
    return res
  }

  async function search(data) {
    return searchProduct(data)
  }

  async function fetchBrandStock(params) {
    const res = await getBrandStock(params)
    brandStock.value = res || {}
    return res
  }

  function setCategoryId(id) {
    categoryId.value = id
  }

  function clearCategoryId() {
    categoryId.value = null
  }

  return {
    productList, productDetail, relevanceList, recommendList,
    recommendDetail, suggestKeywords, brandStock, categoryId,
    fetchProductList, fetchDetail, fetchDetailWithMember,
    fetchRelevance, fetchRecommend, fetchRecommendDetail,
    fetchSuggestKeyword, search, fetchBrandStock,
    setCategoryId, clearCategoryId
  }
})
