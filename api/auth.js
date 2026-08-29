import { del } from '@/utils/request'

export function deleteAccount() {
  return del('/auth/delUser', {}, { showLoading: true })
}
