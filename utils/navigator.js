import { useUserStore } from '@/store/user'

// ============ 老路径兼容表 ============
// 后端下发的 URL 可能还是历史路径, 这里做一层重写
// 匹配优先级: 精确匹配 (含 query) > 路径前缀匹配 (纯 path)
const LEGACY_PATH_REWRITE = [
  // --- 精确匹配 (path + query → 新 path + 新 query) ---
  { from: '/pages_takeout/store/list?from=ziqu',    to: '/pages-sub/store/list?mode=select' },
  { from: '/pages_takeout/store/list?from=daodian',  to: '/pages-sub/store/list?mode=browse' },
  // --- 路径前缀匹配 (老路径 → 新路径, 原 query 丢弃) ---
  { from: '/pages_takeout/store/list',        to: '/pages-sub/store/list' },
  { from: '/pages_takeout/store/deliveryStore', to: '/pages-sub/store/deliveryStore' },
  { from: '/pages_takeout/store/detail',      to: '/pages-sub/store/detail' },
  { from: '/pages_takeout/store/certificate', to: '/pages-sub/common/webview' },
  { from: '/pages_takeout/search/index',      to: '/pages-sub/product/search' },
]

/**
 * 老路径 → 新路径重写
 *   精确匹配优先: "/pages_takeout/store/list?from=ziqu" → "/pages-sub/store/list?mode=browse"
 *   前缀匹配兜底: "/pages_takeout/store/list?foo=bar" → "/pages-sub/store/list" (原 query 丢弃)
 *   非历史路径原样返回
 */
export const rewriteLegacyPath = (rawUrl) => {
  if (!rawUrl || !rawUrl.startsWith('/')) return rawUrl

  for (const rule of LEGACY_PATH_REWRITE) {
    if (rawUrl === rule.from) return rule.to
  }
  for (const rule of LEGACY_PATH_REWRITE) {
    if (rule.from.includes('?')) continue // 精确匹配条目不做前缀
    if (rawUrl.startsWith(rule.from)) return rule.to
  }
  return rawUrl
}

// hash → 本地小程序页面的映射表（按需扩展）
const HASH_MAP = {
  memberAddr: '/pages-sub/user/address/addressList',
  memberCenter: '/pages/vip/index',
  couponCenter: '/pages-sub/user/coupon/getCoupon',
}

// tabbar 页面白名单（必须用 switchTab, 不能用 navigateTo）
const TABBAR_PATHS = new Set([
  '/pages/home/index',
  '/pages/wine/index',
  '/pages/vip/index',
  '/pages/order/index',
  '/pages/my/index',
])

// 待补跳的目标 URL（全局单例, 登录拦截暂存, 登录成功后消费）
let pendingNav = null // { path, tabbar }

/**
 * http(s) URL 内部 hash 拦截 → 命中则直接转本地小程序页
 */
const HTTP_HASH_REDIRECT = {
  '#guestStay.html': '/pages-sub/guestOrder/list',
  '#pickupCardRecord.html': '/pages-sub/pickupCard/pickupCardRecord/pickupCardList',
  '#moutaiCard.html': '/pages-sub/pickupCard/index?cardType=MOUTAI_CARD',
  '#goodsCard.html': '/pages-sub/pickupCard/index?cardType=LUXURY_GOODS_CARD',
}

/**
 * 解析跳转路径, 返回 { path, tabbar }
 */
const resolveUrl = (rawUrl) => {
  if (!rawUrl) return null

  // 0. 老路径兼容重写 (后端可能还下发 pages_takeout/* 历史路径)
  rawUrl = rewriteLegacyPath(rawUrl)

  // 1. 纯 hash 映射 → 本地小程序页面（优先, 命中后直接返回, 不再走 http→webview 包装）
  for (const [hash, path] of Object.entries(HASH_MAP)) {
    // 匹配 #memberAddr 或 #memberAddr.html
    if (rawUrl.includes('#' + hash) || rawUrl.includes('#' + hash + '.html')) {
      return { path, tabbar: TABBAR_PATHS.has(path) }
    }
  }

  // 2. needLogin 参数剥离（它是跳转指令, 不是业务参数）
  const url = rawUrl.replace(/[?&]needLogin=true/, '')

  // 3. 完整 http/https URL
  if (/^https?:\/\//.test(url)) {
    // 3a. http URL 内部 hash 命中本地映射 → 直接跳本地页, 不走 webview
    for (const [hash, path] of Object.entries(HTTP_HASH_REDIRECT)) {
      if (url.includes(hash)) {
        return { path, tabbar: TABBAR_PATHS.has(path) }
      }
    }
    // 3b. 普通 H5 → 包成 webview
    return {
      path: `/pages-sub/common/webview?url=${encodeURIComponent(url)}`,
      tabbar: false,
    }
  }

  // 4. 本地路径（如 /pages-sub/user/setting/setting）
  return { path: url, tabbar: TABBAR_PATHS.has(url) }
}

const doNavigate = ({ path, tabbar }) => {
  if (tabbar) {
    uni.switchTab({ url: path })
  } else {
    uni.navigateTo({ url: path })
  }
}

/**
 * 通用跳转入口
 * - 检测 needLogin → 未登录则存 pending, 返回 false, 调用方弹登录框
 * - 已登录或无需登录 → 直接跳转, 返回 true
 *
 * @param {string} rawUrl 原始跳转路径（可带 hash / needLogin / 完整 http）
 * @returns {boolean} true=已发起跳转  false=需要登录等待补跳
 */
export const navigate = (rawUrl) => {
  const needLogin = rawUrl.includes('needLogin=true')
  const resolved = resolveUrl(rawUrl)
  if (!resolved) return false

  const userStore = useUserStore()

  if (needLogin && !userStore.isLogin) {
    pendingNav = resolved
    return false
  }

  doNavigate(resolved)
  return true
}

/**
 * 登录成功后调用 — 消费被拦截的待跳转目标
 */
export const consumePendingNav = () => {
  const nav = pendingNav
  pendingNav = null
  if (nav) doNavigate(nav)
}

/**
 * 全局 monkey patch uni 跳转 API — 让所有代码里的直接 uni.navigateTo({ url }) 都自动走老路径重写
 *   App.vue onLaunch 时调用一次即可
 */
export const installLegacyPathRewrite = () => {
  const patch = (methodName) => {
    const original = uni[methodName]
    if (typeof original !== 'function') return
    uni[methodName] = (options) => {
      if (options && typeof options.url === 'string') {
        options.url = rewriteLegacyPath(options.url)
      }
      return original(options)
    }
  }
  patch('navigateTo')
  patch('redirectTo')
  patch('switchTab')
  patch('reLaunch')
}

// ============ 带 payload 跳页工具 ============
// 解决 "JSON.stringify + encodeURIComponent + URL 拼接 + 参数名统一" 重复模式
// 统一用 __data 作为 query 参数名, 避免每次 storeData / storeDetail / addressInfo 拼错

/** URL query 安全长度 (微信小程序约 2048, 留 248 安全边距) */
const MAX_QUERY_LEN = 1800
/** Storage 一次性传递的 key 前缀 (__payload_xxx, 接收方读完自动清理) */
const STORAGE_PREFIX = '__payload_'

/**
 * 带 payload 跳页
 *   • payload 较小 → encodeURIComponent 后挂在 URL 的 __data 参数上
 *   • payload 过大 → 自动 fallback 到 Storage 一次性传递
 *
 * @param {string} url    目标页面路径 (如 '/pages-sub/store/detail')
 * @param {*}      payload 任意可 JSON.stringify 的值
 * @returns {boolean}     true=已发起跳转  false=需要登录 (navigate 内部判断)
 */
export const navigateWithData = (url, payload) => {
  const raw = JSON.stringify(payload)
  const encoded = encodeURIComponent(raw)

  if (encoded.length <= MAX_QUERY_LEN) {
    // 常规: 走 URL query
    return navigate(`${url}?__data=${encoded}`)
  }

  // 超限: 走 Storage 一次性传递
  const storageKey = `${STORAGE_PREFIX}${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  uni.setStorageSync(storageKey, payload)
  return navigate(`${url}?__storage_key=${encodeURIComponent(storageKey)}`)
}

/**
 * 从 onLoad options 中解出 payload
 *   优先取 URL query 的 __data, 没有则 fallback 到 __storage_key 再读 Storage
 *   失败兜底空对象 {}, 不需要调用方写 try/catch
 *
 * @param {Object} options onLoad(options) 的原始参数对象
 * @returns {*} payload, 失败则 {}
 */
export const decodeRouteData = (options) => {
  if (!options) return {}

  // 1. URL query 方式 (短 payload)
  if (options.__data) {
    try {
      return JSON.parse(decodeURIComponent(options.__data))
    } catch (e) {
      console.warn('decodeRouteData __data 解析失败:', e)
    }
  }

  // 2. Storage 一次性传递 (长 payload)
  if (options.__storage_key) {
    try {
      const key = decodeURIComponent(options.__storage_key)
      const data = uni.getStorageSync(key)
      uni.removeStorageSync(key) // 读完即清, 防止脏数据
      return data || {}
    } catch (e) {
      console.warn('decodeRouteData storage 解析失败:', e)
    }
  }

  return {}
}
