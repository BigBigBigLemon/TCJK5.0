import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getPlusMemberInfo, getVipMemberInfo, getPlusUpgradeVipInfo } from '@/api/member'
import { getMonthCouponList } from '@/api/coupon'

export const useMemberStore = defineStore('member', () => {
  const plusCardInfo = ref({}) // 开通plus会员信息
  const vipCardInfo = ref({}) // 开通vip会员信息
  const plusUpgradeInfo = ref({}) // plus升级vip会员信息
  const plusCardPrice = ref(0) // 开通plus会员价格，单位分
  const vipCardPrice = ref(0) // 开通vip会员价格，单位分
  const plusUpgradePrice = ref(0) // plus升级vip会员价格，单位分
  const plusCardPriceUnderline = ref(0) // 开通plus会员划线价，单位分
  const vipCardPriceUnderline = ref(0) // 开通vip会员划线价，单位分
  const plusUpgradePriceUnderline = ref(0) // plus升级vip会员划线价，单位分


  // 会员月券包
  const monthCouponList = ref([])

  // 券包总额: 只计通用券 (promotionTypeCode != 'DISCOUNT'), 单位分
  const giftBagTotalAmount = computed(() =>
    monthCouponList.value
      .filter(i => i.promotionTypeCode !== 'DISCOUNT')
      .reduce((sum, i) => sum + (i.faceValue || 0), 0)
  )

  // 是否已领取 (任一券 status === 'Y')
  const isCouponReceived = computed(() =>
    monthCouponList.value.some(i => i.status === 'Y')
  )

  // 是否有券包展示 (有总额或有列表)
  const hasMonthCoupons = computed(() => monthCouponList.value.length > 0)

  const fetchPlusCardInfo = async (data) => {
    const res = await getPlusMemberInfo(data)
    plusCardInfo.value = res || {}
    const priceObject = res?.cardList?.[0] || {}
    plusCardPrice.value = priceObject.discountPrice || 0
    plusCardPriceUnderline.value = (priceObject.cardPrice && priceObject.cardPrice !== priceObject.discountPrice) ? priceObject.cardPrice : 0
    return res
  }

  const fetchVipCardInfo = async (data) => {
    const res = await getVipMemberInfo(data)
    vipCardInfo.value = res || {}
    const priceObject = res?.cardList?.[0] || {}
    vipCardPrice.value = priceObject.discountPrice || 0
    vipCardPriceUnderline.value = (priceObject.cardPrice && priceObject.cardPrice !== priceObject.discountPrice) ? priceObject.cardPrice : 0
    return res
  }

  const fetchPlusUpgradeInfo = async (data) => {
    const res = await getPlusUpgradeVipInfo(data)
    plusUpgradeInfo.value = res || {}
    const priceObject = res?.cardList?.[0] || {}
    plusUpgradePrice.value = priceObject.discountPrice || 0
    plusUpgradePriceUnderline.value = (priceObject.cardPrice && priceObject.cardPrice !== priceObject.discountPrice) ? priceObject.cardPrice : 0
    return res
  }

  const fetchMonthCouponList = async () => {
    const res = await getMonthCouponList()
    monthCouponList.value = res || []
    return res
  }

  return {
    plusCardInfo, vipCardInfo, plusUpgradeInfo,
    monthCouponList, giftBagTotalAmount, isCouponReceived, hasMonthCoupons, plusCardPrice, vipCardPrice, plusUpgradePrice,
    plusCardPriceUnderline, vipCardPriceUnderline, plusUpgradePriceUnderline,
    fetchPlusCardInfo, fetchVipCardInfo, fetchPlusUpgradeInfo,
    fetchMonthCouponList,
  }
})
