import { post } from '@/utils/request'

export function buyAgain(data) {
  return post('/scan/buyAgain', data, { showLoading: true })
}
