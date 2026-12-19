let cached = null

export const getNavInfo = () => {
  if (cached) return cached

  const win = uni.getWindowInfo()
  const statusBarHeight = win.statusBarHeight || 0
  const windowWidth = win.windowWidth
  const windowHeight = win.windowHeight
  const safeAreaInsets = win.safeArea || { top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0 }
  const safeBottomInset = safeAreaInsets.bottom - safeAreaInsets.height
  const menuButtonInfo = wx.getMenuButtonBoundingClientRect()
  const menuButtonTop = menuButtonInfo.top
  const menuButtonBottom = menuButtonInfo.bottom
  const menuButtonLeft = menuButtonInfo.left
  const menuButtonRight = menuButtonInfo.right
  const menuButtonHeight = menuButtonInfo.height
  const navigationBarHeight = menuButtonBottom + 8

  // px → rpx 换算: 750rpx = windowWidth(px), 1px = 750/windowWidth rpx
  const toRpx = (px) => Math.round(px * 750 / windowWidth)

  cached = {
    statusBarHeight,
    statusBarHeightRpx: toRpx(statusBarHeight),
    navigationBarHeight,
    navigationBarHeightRpx: toRpx(navigationBarHeight),
    menuButtonTop,
    menuButtonBottom,
    menuButtonLeft,
    menuButtonRight,
    menuButtonHeight,
    windowWidth,
    windowHeight,
    safeAreaInsets,
    safeBottomInset,
    safeBottomInsetRpx: toRpx(safeBottomInset),
    /** px → rpx 转换工具函数 */
    toRpx,
    scrollHeight(extraTop = 0, extraBottom = 50) {
      return windowHeight - navigationBarHeight - extraTop - extraBottom
    },
  }

  return cached
}
