import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { addCartItem, changeCartItem, deleteCartItems, getCartInfo, selectAllCart, setSelectedItem, switchCartScale, buyAgain } from '@/api/cart'

export const useCartStore = defineStore('cart', () => {
  const cartInfo = ref({})

  const bundles = computed(() => cartInfo.value?.bundles || [])
  const normalBundle = computed(() => bundles.value.find(b => b.idx === 0))
  const invalidBundle = computed(() => bundles.value.find(b => b.idx === 2))
  const notMatchBundle = computed(() => bundles.value.find(b => b.idx === 3))
  const normalItems = computed(() => normalBundle.value?.items || [])
  const invalidItems = computed(() => invalidBundle.value?.items || [])
  const notMatchItems = computed(() => notMatchBundle.value?.items || [])

  /** 已选中商品的数量 (按 item 计数, 不按 amount) */
  const cartNum = computed(() =>
    normalItems.value.reduce((n, it) => n + (it.selected ? it.amount : 0), 0)
  )

  /** 变更类接口工厂: 返回 { normal } 包裹结构, 统一解包写入 cartInfo */
  const wrapCartAction = (apiFn) => async (data, opts = {}) => {
    const res = await apiFn(data, opts)
    cartInfo.value = res.normal || {}
    return res
  }

  /**
   * 拉取购物车全量数据
   * @param {object} params - 可覆盖默认查询参数
   * @param {object} opts   - request options (commonParams / showLoading 等)
   */
  const fetchCartInfo = async (params = {}, opts = {}) => {
    const data = await getCartInfo(params, opts)
    cartInfo.value = data.normal || {}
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
    notMatchBundle,
    normalItems,
    invalidItems,
    notMatchItems,
    cartNum,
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
