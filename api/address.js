import { get, post } from '@/utils/request'

// ====== 地址 ======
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

// ====== 地理编码 (原 geo.js) ======
export function decodeGeo(data) {
  return post('/geo/decode', data)
}

export function findAllProvince() {
  return get('/geo/findAllProvince')
}

export function findCitiesByProvince(provinceId) {
  return get('/geo/findCitiesByProvinceId', { provinceId })
}

export function findDistrictsByCity(cityId) {
  return get('/geo/findDistrictsByCityId', { cityId })
}

export function getCouponProvinces(data) {
  return post('/coupon/queryAllProvinces', data)
}

export function getCouponCities(data) {
  return post('/coupon/queryAllCitiesByProvince', data)
}

export function getCouponDistricts(data) {
  return post('/coupon/queryAllDistrictsByCity', data)
}
