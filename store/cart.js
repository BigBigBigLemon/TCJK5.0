import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { addCartItem, changeCartItem, deleteCartItems, getCartInfo, selectAllCart, setSelectedItem, switchCartScale, buyAgain } from '@/api/cart'

export const useCartStore = defineStore('cart', () => {
  const cartInfo = ref({})

  const bundles = computed(() => cartInfo.value?.bundles || [])
  const normalBundle = computed(() => bundles.value.find(b => b.idx === 0))
  const invalidBundle = computed(() => bundles.value.find(b => b.idx === 2))
  const normalItems = computed(() => normalBundle.value?.items || [])
  const invalidItems = computed(() => invalidBundle.value?.items || [])

  const cartNum = computed(() => {
    let count = 0
    normalItems.value.forEach(item => { if (item.selected) count += item.amount || 0 })
    return count
  })

  const cartTotalPrice = computed(() => cartInfo.value?.totalPrice || 0)

  /** 变更类接口工厂: 返回 { normal } 包裹结构, 统一解包写入 cartInfo */
  const wrapCartAction = (apiFn) => async (data, opts = {}) => {
    const res = await apiFn(data, opts)
    cartInfo.value = res?.normal || res
    return res
  }

  /**
   * 拉取购物车全量数据
   * @param {object} params - 可覆盖默认查询参数
   * @param {object} opts   - request options (commonParams / showLoading 等)
   */
  const fetchCartInfo = async (params = {}, opts = {}) => {
    const data = await getCartInfo(params, opts)
    cartInfo.value = data || {}
    return data
  }

  const addItem = wrapCartAction(addCartItem)
  const changeItem = wrapCartAction(changeCartItem)
  const deleteItems = wrapCartAction(deleteCartItems)
  const selectAll = wrapCartAction(selectAllCart)
  const selectItem = wrapCartAction(setSelectedItem)
  const switchScale = wrapCartAction(switchCartScale)
  const buyAgainAction = wrapCartAction(buyAgain)

  const clearCart = () => { cartInfo.value = {} }

  return {
    cartInfo,
    bundles,
    normalBundle,
    invalidBundle,
    normalItems,
    invalidItems,
    cartNum,
    cartTotalPrice,
    fetchCartInfo,
    addItem,
    changeItem,
    deleteItems,
    selectAll,
    selectItem,
    switchScale,
    buyAgainAction,
    clearCart
  }
})
