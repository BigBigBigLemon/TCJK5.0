import { useUserStore } from '@/store/user'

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
