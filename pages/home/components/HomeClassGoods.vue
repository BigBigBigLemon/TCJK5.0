<template>
  <!-- ClassGoods: 精选推荐, 3 列 flex-wrap 网格 + tab 切换 -->
  <view class="class-goods" v-if="tabs.length">
    <!-- tab 横滑 (sticky 灰底) -->
    <scroll-view scroll-x class="cg-tabs" scroll-with-animation :scroll-into-view="'nav' + currentTab"
      :show-scrollbar="false">
      <view v-for="(tab, i) in tabs" :key="i" :id="'nav' + i" class="cg-tab" :class="{ active: currentTab === i }"
        @tap="switchTab(i)">
        {{ tab.firstTitle }}
        <view class="cg-tab__active-bg"></view>
      </view>
    </scroll-view>

    <!-- swiper: 按 tab 切换显示对应 grid -->
    <swiper class="cg-swiper" :current="currentTab" @change="onSwiperChange" :style="{ height: swiperHeight + 'px' }">
      <swiper-item v-for="(content, ci) in tabs" :key="ci">
        <view :id="'cg-content-' + ci" class="cg-grid">
          <view v-for="(item, ii) in content.Items" :key="ii" class="cg-item" @click="goDetail(item)">
            <view class="cg-item__img-box">
              <image lazy-load :lazy-load-margin="1" class="cg-item__img"
                :src="item.logo ? imgPrefix + item.logo : defaultImg" mode="aspectFill" />
            </view>
            <view class="cg-item__info">
              <view class="cg-item__title">{{ item.name }}</view>
              <view class="cg-item__price-row">
                <view class="cg-item__price">
                  <text class="cg-item__yuan">￥</text>{{ priceYuan(item.normalFinalTPrice) }}
                </view>
                <view v-if="item.normalFinalPrice > item.normalFinalTPrice" class="cg-item__price-original">
                  ￥{{ priceYuan(item.normalFinalPrice) }}
                </view>
              </view>
              <!-- TODO: MemberPrice 组件接入 -->
              <view class="cg-item__member">
                <text v-if="item.vipPrice !== undefined">会员价 ￥{{ priceYuan(item.vipPrice) }}</text>
              </view>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>
    <view v-if="!hasItems" class="cg-empty">暂无数据</view>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const instance = getCurrentInstance()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const defaultImg = imgPrefix + 'wxaNew/tcjk_1.png'

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)
const swiperHeight = ref(150)

const hasItems = computed(() => tabs.value[currentTab.value]?.Items?.length > 0)

const priceYuan = (fen) => (fen / 100).toFixed(2)

const switchTab = (i) => {
  currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

// ====== 动态测量 swiper 高度 ======
// 每个 tab 的商品数不同 → 网格高度不同, 需要测出来再赋给 swiper
const setSwiperHeight = () => {
  const elId = '#cg-content-' + currentTab.value
  uni.createSelectorQuery().in(instance)
    .select(elId).boundingClientRect((rect) => {
      if (rect?.height) swiperHeight.value = rect.height
    }).exec()
}

// tab 切换后测量
watch(currentTab, () => {
  nextTick(setSwiperHeight)
})

// 初始加载后测量
watch(tabs, (val) => {
  if (val?.length) nextTick(setSwiperHeight)
}, { immediate: true })

const goDetail = (item) => {
  if (!item?.productCode) return
  uni.showToast({ title: '跳转: ' + item.productCode, icon: 'none' })
  // TODO: navigateTo 商品详情页
}
</script>

<style scoped>
/* ====== tab 横滑 (sticky 灰底) ====== */
.cg-tabs {
  width: 100%;
  box-sizing: border-box;
  white-space: nowrap;
  padding: 6rpx 0;
}

.cg-tab {
  width: 140rpx;
  display: inline-block;
  text-align: center;
  font-weight: 500;
  font-size: 28rpx;
  line-height: 42rpx;
  padding: 12rpx;
  color: #666;
  position: relative;
  transition: color 0.3s;
}

.cg-tab.active {
  color: #241DC2;
  font-weight: 700;
}

/* 激活态黄色圆角徽章: 基态藏在 tab 左侧边缘外, 激活时从左到右滑入右下角 */
.cg-tab__active-bg {
  width: 44rpx;
  height: 24rpx;
  background: #FFD01C;
  border-radius: 4rpx 16rpx 4rpx 4rpx;
  position: absolute;
  top: 50%;
  right: 10rpx;
  z-index: -1;
  opacity: 0;
  transform: translate(-100rpx, -50%);
  transition: transform 0.3s ease-out;
}

.cg-tab.active .cg-tab__active-bg {
  transform: translate(0, -50%);
  opacity: 1;
}

/* ====== swiper + 3 列 flex-wrap 网格 ====== */
.cg-swiper {
  width: 100%;
}

.cg-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  padding-top: 20rpx;
}

/* ====== 商品卡片 ====== */
.cg-item {
  border-radius: 10rpx;
  width: calc((100% - 40rpx) / 3);
  margin-bottom: 20rpx;
  margin-right: 20rpx;
  background: #fff;
  overflow: hidden;
}

.cg-item:nth-child(3n) {
  margin-right: 0;
}

.cg-item__img-box {
  position: relative;
  height: 218rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0 0 10rpx 10rpx;
  background: #f5f5f5;
}

.cg-item__img {
  width: 218rpx;
  height: 218rpx;
}

.cg-item__info {
  width: 100%;
  padding: 24rpx 16rpx;
  box-sizing: border-box;
}

.cg-item__title {
  color: #111;
  font-size: 24rpx;
  font-weight: 500;
  min-height: 68rpx;
  line-height: 36rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cg-item__price-row {
  display: flex;
  align-items: center;
  margin-top: 16rpx;
}

.cg-item__price {
  color: #241DC2;
  font-size: 32rpx;
  font-weight: 700;
}

.cg-item__yuan {
  color: #241DC2;
  font-size: 20rpx;
  font-weight: 700;
}

.cg-item__price-original {
  color: #999;
  font-size: 20rpx;
  font-weight: 400;
  text-decoration: line-through;
  margin-left: 4rpx;
}

.cg-item__member {
  margin-top: 8rpx;
  display: flex;
}

.cg-empty {
  padding: 150rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}
</style>
