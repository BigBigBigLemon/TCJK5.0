import { post } from '@/utils/request'

// ====== 购物车 ======
export const addCartItem = (data) => post('/cart/addShopCartItem', data, { showLoading: true })
export const changeCartItem = (data) => post('/cart/changeShopCartItem', data)
export const deleteCartItems = (data) => post('/cart/deleteItems', data, { showLoading: true })
export const getCartInfo = (data) => post('/cart/getShopCartInfo', data)
export const selectAllCart = (data) => post('/cart/selectAll', data)
export const setSelectedItem = (data) => post('/cart/selectedItem', data)
export const switchCartScale = (data) => post('/cart/switchScale', data)

// ====== 扫码复购 (原 scan.js) ======
export const buyAgain = (data) => post('/scan/buyAgain', data, { showLoading: true })
