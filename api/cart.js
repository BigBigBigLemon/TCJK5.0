import { post } from '@/utils/request'

export function addCartItem(data) {
  return post('/cart/addShopCartItem', data, { showLoading: true })
}

export function changeCartItem(data) {
  return post('/cart/changeShopCartItem', data)
}

export function deleteCartItems(data) {
  return post('/cart/deleteItems', data, { showLoading: true })
}

export function getCartInfo(data) {
  return post('/cart/getShopCartInfo', data)
}

export function selectAllCart(data) {
  return post('/cart/selectAll', data)
}

export function setSelectedItem(data) {
  return post('/cart/selectedItem', data)
}

export function switchCartScale(data) {
  return post('/cart/switchScale', data)
}
