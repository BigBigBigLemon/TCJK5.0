/**
 * 坐标系转换工具
 *
 * 本项目涉及的坐标系:
 * - WGS84: 国际通用 (GPS 原始数据, 微信小程序不用)
 * - GCJ02: 火星坐标 (腾讯地图 / 高德地图 / uni.getLocation 默认返回 type=gcj02)
 * - BD09:  百度坐标 (百度地图 / 本项目后端 API 使用)
 *
 * 坐标顺序约定: 函数签名统一 (lng, lat) 入参, 返回 { lng, lat }
 * 但注意不同 API 的字段命名可能不同, 见下方快捷函数
 *
 * 参考: https://lbsyun.baidu.com/faq/api?title=webapi/appendix/ak/coords
 */

const X_PI = (Math.PI * 3000.0) / 180.0

/**
 * GCJ02 (火星) → BD09 (百度)
 * 适用于: uni.getLocation 拿到的坐标 → 传给后端 / 百度地图 API
 */
export const gcj02ToBd09 = (lng, lat) => {
  const z = Math.sqrt(lng * lng + lat * lat) + 0.00002 * Math.sin(lat * X_PI)
  const theta = Math.atan2(lat, lng) + 0.000003 * Math.cos(lng * X_PI)
  return {
    lng: z * Math.cos(theta) + 0.0065,
    lat: z * Math.sin(theta) + 0.006,
  }
}

/**
 * BD09 (百度) → GCJ02 (火星)
 * 适用于: 后端返回 bd09 坐标 → 传给 <map> markers / 腾讯地图 API
 */
export const bd09ToGcj02 = (lng, lat) => {
  const x = lng - 0.0065
  const y = lat - 0.006
  const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * X_PI)
  const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * X_PI)
  return {
    lng: z * Math.cos(theta),
    lat: z * Math.sin(theta),
  }
}
