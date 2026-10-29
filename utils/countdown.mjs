/**
 * 倒计时组合式函数
 * 独立于 UI / Store，便于单元测试与复用
 */
import { ref, onBeforeUnmount } from 'vue'

export const useCountdown = (initialSeconds = 60) => {
  const count = ref(0)
  let timer = null

  const start = (seconds = initialSeconds) => {
    stop()
    count.value = seconds
    timer = setInterval(() => {
      count.value--
      if (count.value <= 0) stop()
    }, 1000)
  }

  const stop = () => {
    if (timer) { clearInterval(timer); timer = null }
    if (count.value > 0) count.value = 0
  }

  onBeforeUnmount(stop)

  return { count, start, stop }
}
