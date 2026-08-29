import { get, post } from '@/utils/request'

export function getAllAddress() {
  return get('/users/address/new/getAllAddress')
}

export function saveOrUpdateAddress(data) {
  return post('/users/address/new/saveOrUpdate', data, { showLoading: true })
}

export function deleteAddress(data) {
  return post('/users/address/new/delAddress', data, { showLoading: true })
}

export function getUserNearAddress(params) {
  return get('/users/address/new/getUserNearAddress', params)
}

export function getAllAddressGuest(data) {
  return post('/users/address/new/getAllAddressGuest', data)
}

export function getAllLabels() {
  return get('/users/address/new/allLabels')
}

export function updateOrSaveLabel(data) {
  return post('/users/address/new/updateOrSaveLabel', data, { showLoading: true })
}

export function deleteLabel(data) {
  return post('/users/address/new/delLabel', data)
}
