import { post } from '@/utils/request'

// ====== 购物车 ======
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

// ====== 扫码复购 (原 scan.js) ======
export function buyAgain(data) {
  return post('/scan/buyAgain', data, { showLoading: true })
}
