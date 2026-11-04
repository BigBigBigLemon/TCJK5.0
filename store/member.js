import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getPlusMemberInfo, getVipMemberInfo, getPlusUpgradeVipInfo } from '@/api/memberCard'
import { rechargeMember, paidMember, paidMemberPro, getPaidMemberAB, getPaidOrderInfo, getMemberChangeRecord, expireVipRefund, expirePlusRefund, activeCarCoupon } from '@/api/user'
import { getMonthCouponList } from '@/api/coupon'
import { setVIPInfo, getVIPInfo } from '@/utils/auth'

export const useMemberStore = defineStore('member', () => {
  const plusCardInfo = ref({})
  const vipCardInfo = ref({})
  const plusUpgradeInfo = ref({})
  const memberChangeRecords = ref([])
  const paidOrderInfo = ref({})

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

  const recharge = async (data) => {
    const res = await rechargeMember(data)
    return res
  }

  const payVip = async (data) => {
    const res = await paidMember(data)
    return res
  }

  const payUpgrade = async (data) => {
    const res = await paidMemberPro(data)
    return res
  }

  const fetchPaidOrderInfo = async (params) => {
    const data = await getPaidOrderInfo(params)
    paidOrderInfo.value = data || {}
    return data
  }

  const fetchMemberChangeRecord = async (data) => {
    const res = await getMemberChangeRecord(data)
    memberChangeRecords.value = res || []
    return res
  }

  const refundVip = async (data) => {
    return expireVipRefund(data)
  }

  const refundPlus = async (data) => {
    return expirePlusRefund(data)
  }

  const activeCoupon = async (data) => {
    return activeCarCoupon(data)
  }

  return {
    plusCardInfo, vipCardInfo, plusUpgradeInfo,
    memberChangeRecords, paidOrderInfo,
    monthCouponList, giftBagTotalAmount, isCouponReceived, hasMonthCoupons,
    fetchPlusCardInfo, fetchVipCardInfo, fetchPlusUpgradeInfo,
    fetchMonthCouponList,
    recharge, payVip, payUpgrade,
    fetchPaidOrderInfo, fetchMemberChangeRecord,
    refundVip, refundPlus, activeCoupon
  }
})
