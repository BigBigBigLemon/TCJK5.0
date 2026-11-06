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
