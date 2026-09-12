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

  const fetchProtocol = async () => {
    const data = await getGuestProtocol()
    guestProtocols.value = data?.guestProtocols || data || []
    isAgree.value = data?.isAgree || false
    return data
  }

  const agreeProtocol = async (data) => {
    const res = await agreeGuestProtocol(data)
    isAgree.value = res?.isAgree || true
    return res
  }

  const confirmOrder = async (data) => {
    const res = await confirmGuestOrder(data)
    confirmResult.value = res?.msg || ''
    return res
  }

  const createOrder = async (data) => {
    const res = await createPickupOrder(data)
    createResult.value = res?.data || res
    return res
  }

  const cancelOrder = async (data) => {
    const res = await cancelPickupOrder(data)
    cancelResult.value = res?.msg || ''
    return res
  }

  const fetchOverview = async (data) => {
    const res = await findGuestDetail(data)
    guestOrderOverview.value = res?.content || res || []
    return res
  }

  const firstSettle = async (data) => {
    const res = await firstPickupSettle(data)
    pickupInfo.value = res || {}
    return res
  }

  const settle = async (data) => {
    const res = await settlePickupOrder(data)
    pickupInfo.value = res || {}
    return res
  }

  const fetchDepotAndProduct = async (data) => {
    const res = await getDepotAndProduct(data)
    depotRespVos.value = res?.depotRespVos || []
    productRespVos.value = res?.productRespVos || []
    return res
  }

  const checkArea = async (data) => {
    const res = await checkDeliveryArea(data)
    inDeliveryArea.value = res
    return res
  }

  const fetchByCode = async (data) => {
    const res = await getGuestOrderByCode(data)
    guestOrderDetail.value = res || {}
    return res
  }

  const fetchList = async (data) => {
    const res = await getGuestOrderList(data)
    guestOrderList.value = res?.content || res || []
    return res
  }

  const fetchGuestAddressList = async (data) => {
    const res = await getAllAddressGuest(data)
    guestAddressList.value = res || []
    return res
  }

  const setGuestAddress = (data) => {
    guestAddress.value = data
  }

  const clearGuestAddress = () => {
    guestAddress.value = {}
  }

  const setGuestDepot = (data) => {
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
