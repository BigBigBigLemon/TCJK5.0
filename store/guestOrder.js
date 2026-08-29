import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getGuestProtocol,
  agreeGuestProtocol,
  confirmGuestOrder,
  createPickupOrder,
  cancelPickupOrder,
  findGuestDetail,
  firstPickupSettle,
  getDepotAndProduct,
  checkDeliveryArea,
  getGuestOrderByCode,
  getGuestOrderList,
  settlePickupOrder
} from '@/api/guestOrder'
import { getAllAddressGuest } from '@/api/address'

export const useGuestOrderStore = defineStore('guestOrder', () => {
  const guestProtocols = ref([])
  const isAgree = ref(false)
  const guestOrderList = ref([])
  const guestOrderDetail = ref({})
  const guestOrderOverview = ref([])
  const depotRespVos = ref([])
  const productRespVos = ref([])
  const pickupInfo = ref({})
  const confirmResult = ref('')
  const createResult = ref({})
  const cancelResult = ref('')
  const guestAddress = ref({})
  const guestAddressList = ref([])
  const inDeliveryArea = ref(null)
  const guestDepotInfo = ref({})

  async function fetchProtocol() {
    const data = await getGuestProtocol()
    guestProtocols.value = data?.guestProtocols || data || []
    isAgree.value = data?.isAgree || false
    return data
  }

  async function agreeProtocol(data) {
    const res = await agreeGuestProtocol(data)
    isAgree.value = res?.isAgree || true
    return res
  }

  async function confirmOrder(data) {
    const res = await confirmGuestOrder(data)
    confirmResult.value = res?.msg || ''
    return res
  }

  async function createOrder(data) {
    const res = await createPickupOrder(data)
    createResult.value = res?.data || res
    return res
  }

  async function cancelOrder(data) {
    const res = await cancelPickupOrder(data)
    cancelResult.value = res?.msg || ''
    return res
  }

  async function fetchOverview(data) {
    const res = await findGuestDetail(data)
    guestOrderOverview.value = res?.content || res || []
    return res
  }

  async function firstSettle(data) {
    const res = await firstPickupSettle(data)
    pickupInfo.value = res || {}
    return res
  }

  async function settle(data) {
    const res = await settlePickupOrder(data)
    pickupInfo.value = res || {}
    return res
  }

  async function fetchDepotAndProduct(data) {
    const res = await getDepotAndProduct(data)
    depotRespVos.value = res?.depotRespVos || []
    productRespVos.value = res?.productRespVos || []
    return res
  }

  async function checkArea(data) {
    const res = await checkDeliveryArea(data)
    inDeliveryArea.value = res
    return res
  }

  async function fetchByCode(data) {
    const res = await getGuestOrderByCode(data)
    guestOrderDetail.value = res || {}
    return res
  }

  async function fetchList(data) {
    const res = await getGuestOrderList(data)
    guestOrderList.value = res?.content || res || []
    return res
  }

  async function fetchGuestAddressList(data) {
    const res = await getAllAddressGuest(data)
    guestAddressList.value = res || []
    return res
  }

  function setGuestAddress(data) {
    guestAddress.value = data
  }

  function clearGuestAddress() {
    guestAddress.value = {}
  }

  function setGuestDepot(data) {
    guestDepotInfo.value = data
  }

  return {
    guestProtocols, isAgree, guestOrderList, guestOrderDetail,
    guestOrderOverview, depotRespVos, productRespVos, pickupInfo,
    confirmResult, createResult, cancelResult, guestAddress,
    guestAddressList, inDeliveryArea, guestDepotInfo,
    fetchProtocol, agreeProtocol, confirmOrder, createOrder,
    cancelOrder, fetchOverview, firstSettle, settle,
    fetchDepotAndProduct, checkArea, fetchByCode, fetchList,
    fetchGuestAddressList, setGuestAddress, clearGuestAddress, setGuestDepot
  }
})
