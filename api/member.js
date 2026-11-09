import { post } from '@/utils/request'

export function getPlusMemberInfo(data) {
  return post('/memberCard/findMemberCardInfo', data)
}

export function getVipMemberInfo(data) {
  return post('/memberCard/findMemberVipCardInfo', data)
}

export function getPlusUpgradeVipInfo(data) {
  return post('/memberCard/findMemberVipCardInfoPro', data)
}

export function rechargePlus(data) {
  return post('/users/recharge', data)
}

export function rechargeVip(data) {
  return post('/users/paidMember', data)
}

export function rechargePlusUpgradeVip(data) {
  return post('/users/paidMemberPro', data)
}
