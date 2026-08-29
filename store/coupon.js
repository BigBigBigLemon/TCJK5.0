import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getMonthCouponList, receiveMonthCoupon, receiveCoupon,
  getCouponInfo, getMyCouponInfo, bindingCoupon,
  getMyCouponList, getMyThirdCouponList,
  getCouponCategoryList, getCouponList,
  getThirdCouponTemplate, getThirdCouponShops,
  sendBirthdayCoupon, getCouponsByProduct
} from '@/api/coupon'

export const useCouponStore = defineStore('coupon', () => {
  const monthCouponList = ref([])
  const myCouponList = ref([])
  const myThirdCouponList = ref([])
  const categoryList = ref([])
  const couponList = ref([])
  const couponInfo = ref({})
  const myCouponInfo = ref({})
  const thirdTemplate = ref({})
  const thirdShops = ref([])

  async function fetchMonthList(data) {
    const res = await getMonthCouponList(data)
    monthCouponList.value = res || []
    return res
  }

  async function receiveMonth(data) {
    const res = await receiveMonthCoupon(data)
    return res
  }

  async function receive(data) {
    const res = await receiveCoupon(data)
    return res
  }

  async function sendBirthday(data) {
    return sendBirthdayCoupon(data)
  }

  async function fetchByProduct(data) {
    return getCouponsByProduct(data)
  }

  async function fetchCouponInfo(data) {
    const res = await getCouponInfo(data)
    couponInfo.value = res || {}
    return res
  }

  async function fetchMyCouponInfo(data) {
    const res = await getMyCouponInfo(data)
    myCouponInfo.value = res || {}
    return res
  }

  async function bindCoupon(data) {
    return bindingCoupon(data)
  }

  async function fetchMyCoupons(data) {
    const res = await getMyCouponList(data)
    myCouponList.value = res || []
    return res
  }

  async function fetchMyThirdCoupons(data) {
    const res = await getMyThirdCouponList(data)
    myThirdCouponList.value = res || []
    return res
  }

  async function fetchCategoryList(data) {
    const res = await getCouponCategoryList(data)
    categoryList.value = res || []
    return res
  }

  async function fetchCouponList(data) {
    const res = await getCouponList(data)
    couponList.value = res || []
    return res
  }

  async function fetchThirdTemplate(data) {
    const res = await getThirdCouponTemplate(data)
    thirdTemplate.value = res || {}
    return res
  }

  async function fetchThirdShops(data) {
    const res = await getThirdCouponShops(data)
    thirdShops.value = res || []
    return res
  }

  return {
    monthCouponList, myCouponList, myThirdCouponList,
    categoryList, couponList, couponInfo, myCouponInfo,
    thirdTemplate, thirdShops,
    fetchMonthList, receiveMonth, receive, sendBirthday,
    fetchByProduct, fetchCouponInfo, fetchMyCouponInfo,
    bindCoupon, fetchMyCoupons, fetchMyThirdCoupons,
    fetchCategoryList, fetchCouponList, fetchThirdTemplate, fetchThirdShops
  }
})
