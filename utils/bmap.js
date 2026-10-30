/**
 * 百度地图 SDK 二次封装
 *
 * - 单例模式: 全项目共用一个 BMapWX 实例
 * - Promise 化: 将原生回调式 API 转为 Promise, 对齐 request.js 风格
 * - 统一错误处理: fail 回调的 message 自动 Toast (可通过 silent 参数关闭)
 *
 * 配置:
 *   .env 中的 VITE_BMAP_AK 必须填写 (百度地图开放平台申请, 建议选服务端类型 + IP 白名单)
 *   可选: VITE_BMAP_SK (服务密钥, 配置后自动生成 SN 签名)
 *
 * 使用示例:
 *   import { searchPOI, reverseGeocode } from '@/utils/bmap'
 *
 *   // 周边搜索 "美食" (自动触发 wx.getLocation 定位)
 *   const { wxMarkerData } = await searchPOI({ query: '美食', radius: 1000 })
 *
 *   // 指定城市搜索
 *   const { wxMarkerData } = await searchPOI({ query: '超市', region: '北京市' })
 *
 *   // 逆地理编码 (经纬度 -> 地址)
 *   const { wxMarkerData } = await reverseGeocode({ location: '39.9042,116.4074' })
 *
 *   // 地理编码 (地址 -> 经纬度)
 *   const { wxMarkerData } = await geocode({ address: '北京市海淀区上地十街10号' })
 *
 *   // 关键词联想 (输入框 autocomplete)
 *   const { result } = await suggest({ query: '万象城', region: '深圳市' })
 */

import { BMapWX } from './bmap-wx'
import { useLocateStore } from '@/store/locate'

const AK = import.meta.env.VITE_BMAP_AK || ''
const SK = import.meta.env.VITE_BMAP_SK || ''

if (!AK) {
  console.warn('[bmap] VITE_BMAP_AK 未配置, 百度地图接口请求将失败')
}

// 单例实例 (对外导出供需要直接调 SDK 回调式 API 的模块使用, 避免二次 new)
export const bmapInstance = new BMapWX({ ak: AK, sk: SK })

/**
 * 从 locate store 读取已缓存的定位坐标, 拼成 "lat,lng" 字符串
 * store 尚未初始化时 (例如 App.vue 之外的工具函数直接调用) 返回 null
 *
 * @returns {string|null} "纬度,经度" 或 null
 * @private
 */
const getCachedLocation = () => {
  try {
    const { lat, lng } = useLocateStore().bMapLocation
    if (lat && lng) return `${lat},${lng}`
  } catch (_) {
    // store 未就绪: Pinia 未挂载 / 组件外直接调用 → 跳过缓存
  }
  return null
}

/**
 * 通用 SDK 方法调用: 回调式 -> Promise
 *
 * @param {string} method   BMapWX 实例方法名
 * @param {Object} [param]  调用参数 (不含 success/fail)
 * @param {Object} [opts]
 * @param {boolean} [opts.silent=false]  为 true 时不弹错误 Toast
 * @returns {Promise<Object>}  SDK 成功回调的 payload
 * @private
 */
const callSDK = (method, param = {}, opts = {}) => {
  return new Promise((resolve, reject) => {
    bmapInstance[method]({
      ...param,
      success: resolve,
      fail: (err) => {
        if (!opts.silent && err?.message) {
          uni.showToast({ title: err.message, icon: 'none' })
        }
        reject(err)
      },
    })
  })
}

/**
 * POI 检索 (周边 / 城市)
 *
 * 自动判断: 传 region → 城市检索 (不需定位); 否则周边检索
 * location 未显式传入时优先复用 locate store 缓存, 省一次 wx.getLocation
 *
 * @param {Object}   param
 * @param {string}   param.query        关键词, 如 "美食"
 * @param {string}   [param.region]      城市名, 如 "北京市" (传了则不需要定位)
 * @param {string}   [param.location]    中心点 "纬度,经度", 默认自动定位
 * @param {number}   [param.radius]      检索半径 (米), 默认 1000
 * @param {Object}   [opts]              callSDK 选项
 * @returns {Promise<{ originalData, wxMarkerData }>}
 */
export const searchPOI = (param = {}, opts) => {
  // 周边检索 (没传 region) + 没显式传 location → 尝试用 store 缓存
  if (!param.region && !param.location) {
    const cached = getCachedLocation()
    if (cached) param = { ...param, location: cached }
  }
  return callSDK('search', param, opts)
}

/**
 * 关键词模糊检索 (输入联想)
 *
 * @param {Object} param
 * @param {string} param.query    输入关键字
 * @param {string} [param.region] 检索城市, 默认全国
 * @param {string} [param.location] 排序参考点
 * @returns {Promise<{ originalData, result }>}
 */
export const suggest = (param, opts) => callSDK('suggestion', param, opts)

/**
 * 逆地理编码: 经纬度 → 地址描述
 * location 未显式传入时优先复用 locate store 缓存
 * 注意: store 的 bMapLocation 已是 bd09, cache 路径会自动补 coordtype=bd09ll
 *
 * @param {Object} param
 * @param {string} [param.location] "纬度,经度", 默认自动定位
 * @param {Object} [opts] callSDK 选项
 */
export const reverseGeocode = (param = {}, opts) => {
  // 显式传了 location → 用户自己负责坐标类型, 直接调
  if (param.location) {
    return callSDK('reverseGeocoding', param, opts)
  }
  // 尝试 store cache (bd09 坐标), 必须告诉 API coordtype=bd09ll
  const cached = getCachedLocation()
  if (cached) {
    return callSDK('reverseGeocoding', { coordtype: 'bd09ll', ...param, location: cached }, opts)
  }
  // 无 cache → SDK 内部调 wx.getLocation (gcj02, 默认 coordtype 正确)
  return callSDK('reverseGeocoding', param, opts)
}

/**
 * 地理编码: 地址 → 经纬度
 *
 * @param {Object} param
 * @param {string} param.address   地址, 如 "北京市海淀区上地十街10号"
 * @param {string} [param.city]    地址所在城市
 * @returns {Promise<{ originalData, wxMarkerData }>}
 */
export const geocode = (param, opts) => callSDK('geocoding', param, opts)


export default {
  searchPOI,
  suggest,
  reverseGeocode,
  geocode,
}
