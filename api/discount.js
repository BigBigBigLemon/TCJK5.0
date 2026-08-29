import { get, post } from '@/utils/request'

export function getDiscountStatisticsSummary(params) {
  return get('/discount/findAllDiscountStatisticsByMemberId', params)
}

export function getDiscountStatisticsPage(data) {
  return post('/discount/findAllDiscountStatisticsPage', data)
}

export function getDiscountSummary(params) {
  return get('/discount/findDiscountStatisticsByMemberId', params)
}

export function getDiscountPage(data) {
  return post('/discount/findDiscountStatisticsPage', data)
}
