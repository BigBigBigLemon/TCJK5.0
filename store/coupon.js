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
  // ===== 我的优惠券列表（带缓存标记, 避免重复请求）=====
  // key: `${channel}-${status}`  value: { list: [], loaded: false }
  //   channel: 'self' 自营渠道, 'third' 三方渠道
  //   status: 接口需要的状态参数 (SELF_VALID_STATUS / THIRD_VALID_STATUS / SELF_INVALID_STATUS ...)
  const myCouponCache = ref({})

  // ===== 其他 =====
  const monthCouponList = ref([])
  const categoryList = ref([])
  const couponList = ref([])
  const couponInfo = ref({})
  const myCouponInfo = ref({})
  const thirdTemplate = ref({})
  const thirdShops = ref([])

  /** 缓存 key 生成 */
  const cacheKey = (channel, status) => `${channel}-${status}`

  /**
   * 获取我的优惠券列表（带缓存）
   * @param {'self'|'third'} channel
   * @param {string} status - 接口状态参数
   * @param {boolean} force - 强制刷新
   */
  const fetchMyCoupons = async (channel, status, force = false) => {
    const key = cacheKey(channel, status)
    if (!force && myCouponCache.value[key]?.loaded) {
      return myCouponCache.value[key].list
    }

    let list = []
    if (channel === 'self') {
      const res = await getMyCouponList({ page: 0, size: 50, status })
      list = res?.content || []
    } else {
      const res = await getMyThirdCouponList({ lifecycleType: status })
      list = res || []
    }

    myCouponCache.value[key] = { list, loaded: true }
    return list
  }

  /** 让某个 channel 的缓存失效（兑换成功后调用） */
  const invalidateMyCoupons = (channel, status) => {
    delete myCouponCache.value[cacheKey(channel, status)]
  }

  /** 清空所有我的优惠券缓存（登出后调用） */
  const clearMyCouponsCache = () => {
    myCouponCache.value = {}
  }

  // ===== 其他方法 =====

  const fetchMonthList = async (data) => {
    const res = await getMonthCouponList(data)
    monthCouponList.value = res || []
    return res
  }

  const receiveMonth = async (data) => {
    return receiveMonthCoupon(data)
  }

  const receive = async (data) => {
    return receiveCoupon(data)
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

  const fetchCategoryList = async (data) => {
    const res = await getCouponCategoryList(data)
    categoryList.value = res || []
    return res
  }

  const fetchCouponList = async (data) => {
    const res = await getCouponList(data)
    couponList.value = res?.content || []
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
    myCouponCache, monthCouponList, categoryList,
    couponList, couponInfo, myCouponInfo, thirdTemplate, thirdShops,
    fetchMyCoupons, invalidateMyCoupons, clearMyCouponsCache,
    fetchMonthList, receiveMonth, receive, sendBirthday,
    fetchByProduct, fetchCouponInfo, fetchMyCouponInfo,
    bindCoupon, fetchCategoryList, fetchCouponList, fetchThirdTemplate, fetchThirdShops,
  }
})
