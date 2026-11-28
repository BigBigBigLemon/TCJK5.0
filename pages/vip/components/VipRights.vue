<template>
  <view class="rights" >
    <!-- 标题栏 -->
    <view class="title-box flex-between" @click="goEquity">
      <view class="title font-w900">专属权益</view>
      <view class="desc text-sm" :style="{ color: textColor }">查看权益详情<uni-icons type="right" size="14" :color="textColor" /></view>
    </view>

    <!-- 权益方卡: 两列 -->
    <view class="rights-content">
      <view class="col-left">
        <view v-for="item in splitLR.L" :key="item.sort" class="imgItem" @click="$emit('item-click', item)">
          <image class="img" :src="imgPrefix + item.simUrl" mode="aspectFill" />
        </view>
      </view>
      <view class="col-right">
        <view v-for="item in splitLR.R" :key="item.sort" class="imgItem" @click="$emit('item-click', item)">
          <image class="img" :src="imgPrefix + item.simUrl" mode="aspectFill" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  rightsList: { type: Array, default: () => [] },
  textColor: { type: String, default: '#333' },
  memberType: { type: String, default: '' },
})

// 一次遍历分左右列, 模板里直接用 splitLR.L / splitLR.R
const splitLR = computed(() =>
  (props.rightsList || []).reduce((acc, item, i) => {
    const g = Math.floor(i / 3), k = i % 3
    const isEvenGroup = g % 2 === 0
    ;(isEvenGroup ? (k === 0 ? acc.L : acc.R) : (k === 2 ? acc.R : acc.L)).push(item)
    return acc
  }, { L: [], R: [] })
)

const goEquity = () => {
  uni.navigateTo({
    url: `/pages-sub/vip/equity?memberType=${props.memberType}`,
  })
}

defineExpose({
  goEquity,
})

defineEmits(['item-click'])
</script>

<style scoped>
.rights {
  margin: 0 32rpx;
  padding-bottom: 160rpx;
  box-sizing: border-box;
}

.title-box {
  height: 92rpx;
}

.desc {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

/* ===== Flex 两列 ===== */
.rights-content {
  display: flex;
  gap: 24rpx;
}

.col-left,
.col-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.imgItem {
  height: 150rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.imgItem .img {
  width: 100%;
  height: 100%;
}

/* 大卡 (324rpx = 150rpx*2 + gap 24rpx) */
.col-left .imgItem:nth-child(3n+1) {
  height: 324rpx;
}

.col-right .imgItem:nth-child(3n) {
  height: 324rpx;
}
</style>
