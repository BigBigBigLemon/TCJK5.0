import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { addCartItem, changeCartItem, deleteCartItems, getCartInfo, selectAllCart, setSelectedItem, switchCartScale } from '@/api/cart'
import { buyAgain } from '@/api/scan'

export const useCartStore = defineStore('cart', () => {
  const cartInfo = ref({})

  const cartNum = computed(() => {
    let count = 0
    const bundles = cartInfo.value?.bundles || []
    bundles.forEach(bundle => {
      ;(bundle.items || []).forEach(item => {
        if (item.selected) count += item.amount || 0
      })
    })
    return count
  })

  const cartTotalPrice = computed(() => cartInfo.value?.totalPrice || 0)

  /**
   * 购物车动作工厂: 变更类接口返回 { normal } 包裹结构, 统一解包 + 写入 cartInfo
   * 模板: 调 apiFn(data) → cartInfo = res.normal ?? res → return res
   */
  const wrapCartAction = (apiFn) => async (data) => {
    const res = await apiFn(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const fetchCartInfo = async () => {
    const data = await getCartInfo()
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
