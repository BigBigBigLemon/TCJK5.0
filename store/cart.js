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

  const cartTotalPrice = computed(() => {
    return cartInfo.value?.totalPrice || 0
  })

  const fetchCartInfo = async () => {
    const data = await getCartInfo()
    cartInfo.value = data || {}
    return data
  }

  const addItem = async (data) => {
    const res = await addCartItem(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const changeItem = async (data) => {
    const res = await changeCartItem(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const deleteItems = async (data) => {
    const res = await deleteCartItems(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const selectAll = async (data) => {
    const res = await selectAllCart(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const selectItem = async (data) => {
    const res = await setSelectedItem(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const switchScale = async (data) => {
    const res = await switchCartScale(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const buyAgainAction = async (data) => {
    const res = await buyAgain(data)
    cartInfo.value = res?.normal || res
    return res
  }

  const clearCart = () => {
    cartInfo.value = {}
  }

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
