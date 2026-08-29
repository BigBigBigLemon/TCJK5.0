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

  async function fetchCartInfo() {
    const data = await getCartInfo()
    cartInfo.value = data || {}
    return data
  }

  async function addItem(data) {
    const res = await addCartItem(data)
    cartInfo.value = res?.normal || res
    return res
  }

  async function changeItem(data) {
    const res = await changeCartItem(data)
    cartInfo.value = res?.normal || res
    return res
  }

  async function deleteItems(data) {
    const res = await deleteCartItems(data)
    cartInfo.value = res?.normal || res
    return res
  }

  async function selectAll(data) {
    const res = await selectAllCart(data)
    cartInfo.value = res?.normal || res
    return res
  }

  async function selectItem(data) {
    const res = await setSelectedItem(data)
    cartInfo.value = res?.normal || res
    return res
  }

  async function switchScale(data) {
    const res = await switchCartScale(data)
    cartInfo.value = res?.normal || res
    return res
  }

  async function buyAgainAction(data) {
    const res = await buyAgain(data)
    cartInfo.value = res?.normal || res
    return res
  }

  function clearCart() {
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
