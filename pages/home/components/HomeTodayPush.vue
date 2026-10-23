<template>
  <!-- TodayPush: 今日主推, 背景图 + tab swiper + 商品大图 swiper (双 swiper 联动) -->
  <view class="home-today-push" v-if="items.length">
    <!-- 背景图 -->
    <image v-if="bgUrl" class="home-today-push__bg" :src="bgUrl" mode="scaleToFill" />

    <!-- 内容层 -->
    <view class="home-today-push__inner">
      <view class="home-today-push__title">{{ data.name }}</view>

      <!-- tab swiper (上半部分, 带 previous/next-margin 露边角) -->
      <swiper class="home-today-push__tab-swiper" :current="current" @change="onSwiperChange($event, 'tab')"
        :previous-margin="'200rpx'" :next-margin="'200rpx'" circular>
        <swiper-item v-for="(item, i) in items" :key="i" class="home-today-push__tab-item" @click="onTabTap(i)">
          <view class="home-today-push__tab-card" :class="{ active: current === i }">
            <image
              v-if="current === i"
              class="home-today-push__tab-icon"
              :src="imgPrefix + 'wxa4.0/home/activeImg.png'"
              mode="aspectFit"
            />
            <text class="home-today-push__tab-text">{{ item.firstTitle }}</text>
          </view>
        </swiper-item>
      </swiper>

      <!-- 商品大图 swiper (下半部分, 始终渲染所有 item, 靠 CSS 控制非激活项透明度/缩放) -->
      <view class="home-today-push__goods-wrap">
        <swiper class="home-today-push__goods-swiper" :current="current" @change="onSwiperChange($event, 'goods')"
          :previous-margin="'200rpx'" :next-margin="'200rpx'" circular>
          <swiper-item v-for="(item, i) in items" :key="i" class="home-today-push__goods-item"
            @click="onGoodsTap(item)">
            <image class="home-today-push__goods-img" :class="{ active: current === i }" :src="item.imgUrl"
              mode="widthFix" />
          </swiper-item>
        </swiper>

        <!-- 商品摘要 -->
        <view class="home-today-push__abstract">
          <text class="home-today-push__abstract-name">{{ currentItem?.name }}</text>
          <text class="home-today-push__abstract-sub">{{ currentItem?.subTitle }}</text>
          <view class="home-today-push__abstract-price">
            <text class="home-today-push__price-symbol">¥</text>
            <text class="home-today-push__price-now">{{ (currentItem?.normalFinalTPrice || 0) / 100 }}</text>
            <text v-if="hasOriginalPrice" class="home-today-push__price-origin">¥{{ (currentItem?.normalFinalPrice || 0)
              / 100 }}</text>
          </view>
          <!-- TODO: 会员价 MemberPrice 组件, 需要读取 userStore.vipType -->
          <!-- <MemberPrice :item="currentItem" /> -->
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = 'https://tcjk-dev.oss-cn-beijing.aliyuncs.com/'

const items = computed(() => props.data?.Items || [])
const bgUrl = computed(() => props.data?.navigationImgUrl || '')

const current = ref(0)

const currentItem = computed(() => items.value[current.value] || null)

const hasOriginalPrice = computed(() => {
  const item = currentItem.value
  if (!item) return false
  return item.normalFinalPrice !== item.normalFinalTPrice
})

// 双 swiper 联动: tab 和 goods 任何一个 change 都更新 current, 另一方自动同步
const onSwiperChange = (e) => {
  current.value = e.detail.current
}

// 点击 tab 直接切 current (即使是当前项也能触发 swiper 动画)
const onTabTap = (i) => {
  if (i !== current.value) current.value = i
}

const onGoodsTap = (item) => {
  uni.showToast({ title: '跳转商品详情: ' + (item?.name || ''), icon: 'none' })
}
</script>

<style scoped>
.home-today-push {
  position: relative;
  overflow: hidden;
  padding: 24rpx 0 32rpx;
  border-radius: 20rpx;
}

.home-today-push__bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.home-today-push__inner {
  position: relative;
  z-index: 1;
}

/* ===== 标题 ===== */
.home-today-push__title {
  font-size: 32rpx;
  font-weight: 700;
  color: #241DC2;
  padding: 0 24rpx 16rpx;
  border-bottom: 1rpx solid #FFD01C;
}

/* ===== tab swiper ===== */
.home-today-push__tab-swiper {
  height: 72rpx;
  padding-top: 16rpx;
}

.home-today-push__tab-item {
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-today-push__tab-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 66rpx;
  border-radius: 33rpx;
  transition: all 0.25s;
  padding: 0 24rpx;
}

.home-today-push__tab-card.active {
  background: #241dc2;
  
}

.home-today-push__tab-icon {
  width: 18rpx;
  height: 32rpx;
  margin: 0 16rpx 0 0;
  flex-shrink: 0;
}

.home-today-push__tab-text {
  font-size: 28rpx;
  color: #666;
  position: relative;
  z-index: 1;
}

.home-today-push__tab-card.active .home-today-push__tab-text {
  color: #ffd01c;
  font-weight: 600;
}

/* ===== 商品大图 swiper ===== */
.home-today-push__goods-wrap {
  margin-top: 16rpx;
}

.home-today-push__goods-swiper {
  height: 480rpx;
}

.home-today-push__goods-item {
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-today-push__goods-img {
  width: 100%;
  height: 440rpx;
  border-radius: 16rpx;
  opacity: 0.6;
  transform: scale(0.85);
  transition: all 0.3s;
}

.home-today-push__goods-img.active {
  opacity: 1;
  transform: scale(1.4);
}

/* ===== 商品摘要 ===== */
.home-today-push__abstract {
  margin-top: 16rpx;
  padding: 0 24rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.home-today-push__abstract-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #111;
  text-align: center;
}

.home-today-push__abstract-sub {
  font-size: 24rpx;
  color: #666;
  text-align: center;
}

.home-today-push__abstract-price {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
  margin-top: 6rpx;
  justify-content: center;
}

.home-today-push__price-symbol {
  font-size: 24rpx;
  color: #241DC2;
  font-weight: 600;
}

.home-today-push__price-now {
  font-size: 40rpx;
  color: #241DC2;
  font-weight: 700;
  line-height: 1;
}

.home-today-push__price-origin {
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}
</style>
