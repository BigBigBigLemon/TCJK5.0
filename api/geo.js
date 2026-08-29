import { get, post } from '@/utils/request'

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
