import { post } from '@/utils/request'

export function getHomepageData(data) {
  return post('/homepage/new/index', data)
}
