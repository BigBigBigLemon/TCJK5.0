import { get } from '@/utils/request'

export function getInvitedActivity(params) {
  return get('/invited/getInvited', params)
}
