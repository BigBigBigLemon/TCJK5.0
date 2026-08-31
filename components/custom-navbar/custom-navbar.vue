<template>
  <view
    class="custom-navbar"
    :style="{ height: nav.navHeight + 'px', paddingTop: nav.statusBarHeight + 'px' }"
  >
    <view
      class="custom-navbar__content"
      :style="{ height: nav.navigationBarHeight + 'px' }"
    >
      <view
        v-if="showBack"
        class="custom-navbar__back"
        :style="{ width: nav.menuHeight + 'px' }"
        @tap="handleBack"
      >
        <text class="custom-navbar__arrow">‹</text>
      </view>

      <view
        class="custom-navbar__title"
        :style="{ right: nav.menuAvoidWidth + 'px', left: showBack ? nav.menuHeight + 'px' : '0' }"
      >
        <slot>{{ title }}</slot>
      </view>

      <slot name="right"></slot>
    </view>
  </view>

  <view :style="{ height: nav.navHeight + 'px' }"></view>
</template>

<script setup>
import { computed } from 'vue'
import { getNavInfo } from '@/utils/nav'

const props = defineProps({
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: true },
  backPath: { type: String, default: '' }
})

const emit = defineEmits(['back'])

const nav = computed(() => {
  const info = getNavInfo()
  return {
    ...info,
    menuHeight: info.menuButtonInfo?.height || 32
  }
})

function handleBack() {
  emit('back')
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack({ delta: 1 })
  } else if (props.backPath) {
    uni.reLaunch({ url: props.backPath })
  }
}
</script>

<style lang="scss" scoped>
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  box-sizing: border-box;
  background-color: #ffffff;
}

.custom-navbar__content {
  position: relative;
  display: flex;
  align-items: center;
}

.custom-navbar__back {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 48rpx;
  color: #333;
}

.custom-navbar__arrow {
  line-height: 1;
}

.custom-navbar__title {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
