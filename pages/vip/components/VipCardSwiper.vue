<template>
  <view class="card" :style="{ backgroundImage: `url(${imgPrefix}wxa4.0/vip/vipBg.png)` }">
    <swiper class="card-swiper" :current="current" previous-margin="76rpx" next-margin="76rpx" @change="onSwiperChange">
      <swiper-item class="card-swiper-item" v-for="(item, idx) in equityList" :key="idx"
        :class="{ 'item-active': idx === current }">
        {{ item }}
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { useUserStore } from '@/store/user'

const props = defineProps({
  current: { type: Number, required: true },
  imgPrefix: { type: String, required: true },
  equityList: { type: Array, default: () => [] },
  vipType: { type: String, default: 'normal' }
})
console.log(props)

const emit = defineEmits(['update:current'])
const userStore = useUserStore()

const onSwiperChange = (e) => { console.log(e); emit('update:current', e.detail.current) }

</script>

<style scoped>
.card {
  height: 566rpx;
  position: relative;
}

.card-swiper {
  position: relative;
  height: 430rpx;
  top: 200rpx;
}

.card-swiper-item {
  box-sizing: border-box;
  border: 50rpx solid #78c406;
}

.item-active {
  border: 50rpx solid #0697b5;
  transition: all 3s ease-in-out;
}
</style>
