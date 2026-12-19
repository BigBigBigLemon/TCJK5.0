import { post } from '@/utils/request'

// ====== 购物车 ======
// 注: opts 透传给 request, 可传 { commonParams, showLoading } 等
const cartDefault = { depotProduct: false, fastMode: true, cartModel: 'MALL', channel: 'WXA' }

export const getCartInfo = (params = {}, opts = {}) =>
  post('/cart/getShopCartInfo', { ...cartDefault, ...params }, opts)

export const addCartItem = (data, opts = {}) =>
  post('/cart/addShopCartItem', data, { showLoading: true, ...opts })

export const changeCartItem = (data, opts = {}) =>
  post('/cart/changeShopCartItem', data, opts)

export const deleteCartItems = (data, opts = {}) =>
  post('/cart/deleteItems', data, { showLoading: true, ...opts })

export const selectAllCart = (data, opts = {}) =>
  post('/cart/selectAll', data, opts)

export const setSelectedItem = (data, opts = {}) =>
  post('/cart/selectedItem', data, opts)

export const switchCartScale = (data, opts = {}) =>
  post('/cart/switchScale', data, opts)

// ====== 扫码复购 ======
export const buyAgain = (data, opts = {}) =>
  post('/scan/buyAgain', data, { showLoading: true, ...opts })
