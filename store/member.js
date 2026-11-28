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

  // 从接口返回中提取 price / priceUnderline (三处 fetch 共用)
  const extractPrice = (res) => {
    const po = res?.cardList?.[0] || {}
    return {
      price: po.discountPrice || 0,
      underline: (po.cardPrice && po.cardPrice !== po.discountPrice) ? po.cardPrice : 0,
    }
  }

  // 会员月券包
  const monthCouponList = ref([])
  const equityList = ref([])

  /** TYPE 枚举值 → equityList index (index.vue / equity.vue 统一用这个) */
  const EQUITY_INDEX_MAP = {
    NORMAL_MEMBER: 0,
    PAID_MEMBER: 1,
    VIP_MEMBER: 2,
    FRANCHISEE_MEMBER: 2,
    SVIP_MEMBER: 3,
  }

  /** 按 TYPE 取对应权益项 (equity.vue / savingDetails.vue 等分包页面复用) */
  const getEquityItemByType = (memberType) => {
    const idx = EQUITY_INDEX_MAP[memberType]
    if (idx == null) return null
    return equityList.value[idx] || null
  }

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
    const { price, underline } = extractPrice(res)
    plusCardPrice.value = price
    plusCardPriceUnderline.value = underline
    return res
  }

  const fetchVipCardInfo = async (data) => {
    const res = await getVipMemberInfo(data)
    vipCardInfo.value = res || {}
    const { price, underline } = extractPrice(res)
    vipCardPrice.value = price
    vipCardPriceUnderline.value = underline
    return res
  }

  const fetchPlusUpgradeInfo = async (data) => {
    const res = await getPlusUpgradeVipInfo(data)
    plusUpgradeInfo.value = res || {}
    const { price, underline } = extractPrice(res)
    plusUpgradePrice.value = price
    plusUpgradePriceUnderline.value = underline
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
    equityList, getEquityItemByType,
    fetchPlusCardInfo, fetchVipCardInfo, fetchPlusUpgradeInfo,
    fetchMonthCouponList,
  }
})
