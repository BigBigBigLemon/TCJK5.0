let cached = null

export function getNavInfo() {
  if (cached) return cached

  const win = uni.getWindowInfoSync()
  const statusBarHeight = win.statusBarHeight || 0
  const windowWidth = win.windowWidth
  const windowHeight = win.windowHeight

  let navigationBarHeight = 44
  let navHeight = statusBarHeight + navigationBarHeight
  let menuButtonInfo = null
  let menuAvoidWidth = 0

  cached = {
    statusBarHeight,
    navigationBarHeight,
    navHeight,
    menuButtonInfo,
    menuAvoidWidth,
    windowWidth,
    windowHeight,
    scrollHeight(extraTop = 0, extraBottom = 50) {
      return windowHeight - navHeight - extraTop - extraBottom
    }
  }

  return cached
}

export function clearNavCache() {
  cached = null
}
