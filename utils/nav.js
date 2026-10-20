let cached = null

export function getNavInfo() {
  if (cached) return cached

  const win = uni.getWindowInfo()
  const statusBarHeight = win.statusBarHeight || 0
  const windowWidth = win.windowWidth
  const windowHeight = win.windowHeight
  const menuButtonInfo = wx.getMenuButtonBoundingClientRect()
  const menuButtonTop = menuButtonInfo.top
  const menuButtonBottom = menuButtonInfo.bottom
  const menuButtonLeft = menuButtonInfo.left
  const menuButtonRight = menuButtonInfo.right

  let navigationBarHeight = 44
  let navHeight = statusBarHeight + navigationBarHeight

  cached = {
    statusBarHeight,
    navigationBarHeight,
    navHeight,
    menuButtonTop,
    menuButtonBottom,
    menuButtonLeft,
    menuButtonRight,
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
