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

  const fetchMonthList = async (data) => {
    const res = await getMonthCouponList(data)
    monthCouponList.value = res || []
    return res
  }

  const receiveMonth = async (data) => {
    const res = await receiveMonthCoupon(data)
    return res
  }

  const receive = async (data) => {
    const res = await receiveCoupon(data)
    return res
  }

  const sendBirthday = async (data) => {
    return sendBirthdayCoupon(data)
  }

  const fetchByProduct = async (data) => {
    return getCouponsByProduct(data)
  }

  const fetchCouponInfo = async (data) => {
    const res = await getCouponInfo(data)
    couponInfo.value = res || {}
    return res
  }

  const fetchMyCouponInfo = async (data) => {
    const res = await getMyCouponInfo(data)
    myCouponInfo.value = res || {}
    return res
  }

  const bindCoupon = async (data) => {
    return bindingCoupon(data)
  }

  const fetchMyCoupons = async (data) => {
    const res = await getMyCouponList(data)
    myCouponList.value = res || []
    return res
  }

  const fetchMyThirdCoupons = async (data) => {
    const res = await getMyThirdCouponList(data)
    myThirdCouponList.value = res || []
    return res
  }

  const fetchCategoryList = async (data) => {
    const res = await getCouponCategoryList(data)
    categoryList.value = res || []
    return res
  }

  const fetchCouponList = async (data) => {
    const res = await getCouponList(data)
    couponList.value = res || []
    return res
  }

  const fetchThirdTemplate = async (data) => {
    const res = await getThirdCouponTemplate(data)
    thirdTemplate.value = res || {}
    return res
  }

  const fetchThirdShops = async (data) => {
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
