<template>
  <view class="custom-radio">
    <image
      class="custom-radio__img"
      :style="imgStyle"
      :src="modelValue ? resolvedChecked : resolvedUnchecked"
      mode="aspectFit"
    />
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 是否选中 */
  modelValue: { type: Boolean, default: false },
  /** 图标尺寸，单位 rpx */
  size: { type: [Number, String], default: 32 },
  /** 选中图片 URL（可覆盖默认） */
  checkedImg: { type: String, default: '' },
  /** 未选中图片 URL（可覆盖默认） */
  uncheckedImg: { type: String, default: '' },
})

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const DEFAULT_CHECKED = `${imgPrefix}wxa4.0/other/checkbox-checked.png`
const DEFAULT_UNCHECKED = `${imgPrefix}wxa4.0/other/checkbox.png`

const resolvedChecked = computed(() => props.checkedImg || DEFAULT_CHECKED)
const resolvedUnchecked = computed(() => props.uncheckedImg || DEFAULT_UNCHECKED)

const imgStyle = computed(() => ({
  width: `${props.size}rpx`,
  height: `${props.size}rpx`,
}))
</script>

<style scoped>
.custom-radio {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.custom-radio__img {
  display: block;
}
</style>
