import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getPlusMemberInfo, getVipMemberInfo, getPlusUpgradeVipInfo } from '@/api/memberCard'
import { getMonthCouponList } from '@/api/coupon'

export const useMemberStore = defineStore('member', () => {
  const plusCardInfo = ref({})
  const vipCardInfo = ref({})
  const plusUpgradeInfo = ref({})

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
    return res
  }

  const fetchVipCardInfo = async (data) => {
    const res = await getVipMemberInfo(data)
    vipCardInfo.value = res || {}
    return res
  }

  const fetchPlusUpgradeInfo = async (data) => {
    const res = await getPlusUpgradeVipInfo(data)
    plusUpgradeInfo.value = res || {}
    return res
  }

  const fetchMonthCouponList = async () => {
    const res = await getMonthCouponList()
    monthCouponList.value = res || []
    return res
  }

  return {
    plusCardInfo, vipCardInfo, plusUpgradeInfo,
    monthCouponList, giftBagTotalAmount, isCouponReceived, hasMonthCoupons,
    fetchPlusCardInfo, fetchVipCardInfo, fetchPlusUpgradeInfo,
    fetchMonthCouponList,
  }
})
