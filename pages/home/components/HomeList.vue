<template>
  <!-- List (Ranking): 热销排行榜, 完全对齐旧项目结构和样式 -->
  <view class="rankingList" v-if="tabs.length">
    <!-- tab 横向滚动 (sticky, 灰色条) -->
    <scroll-view scroll-x class="scroll-view_H" scroll-with-animation show-scrollbar="false">
      <view class="tabs-scroll-box">
        <view v-for="(tab, i) in tabs" :key="i" class="tabs-scroll-item" :class="{ tabsActive: currentTab === i }"
          @tap="switchTab(i)">
          {{ tab.firstTitle }}
          <view class="activeBg" />
        </view>
      </view>
    </scroll-view>

    <!-- swiper -->
    <swiper class="rankingSwiper" :current="currentTab" circular :autoplay="false" next-margin="88rpx"
      @change="onSwiperChange">
      <swiper-item v-for="(tab, ti) in tabs" :key="ti">
        <view class="ranking-swiper-cont">
          <view class="ranking-itemTop"
            :style="{ backgroundImage: `url('${tab.backgroundImg}')`, backgroundSize: '100% 100%' }">
            <image v-if="tab.tabLogo" class="ranking-itemTop-img" :src="imgPrefix + tab.tabLogo" mode="aspectFit" />
            <view v-else class="ranking-itemTop-img" />
          </view>

          <!-- 商品列表 -->
          <scroll-view v-if="tab.Items?.length" scroll-y class="ranking-swiperList" show-scrollbar="false">
            <view v-for="(listItem, listIndex) in tab.Items" :key="listIndex" class="ranking-item"
              @click="onGoodsTap(listItem)">
              <view class="ranking-item-imgBox">
                <image class="ranking-item-img" :src="imgPrefix + listItem.logo" mode="widthFix" lazy-load />
              </view>
              <view class="ranking-item-right">
                <text class="ranking-item-title">{{ listItem.name }}</text>
                <view class="ranking-item-priceBox">
                  <view class="ranking-item-price">
                    <text class="ranking-item-price-yen">¥</text>{{ ((listItem.normalFinalTPrice || 0) / 100).toFixed(2) }}
                  </view>
                  <view v-if="listItem.normalFinalPrice > listItem.normalFinalTPrice" class="ranking-item-original">
                    <text class="ranking-item-original-yen">¥</text>{{ ((listItem.normalFinalPrice || 0) / 100).toFixed(2) }}
                  </view>
                </view>
                <view class="ranking-item-member">
                  <!-- TODO: MemberPrice 会员价 -->
                </view>
              </view>
            </view>
          </scroll-view>
          <view v-else class="ranking-empty">暂无数据</view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, default: () => ({}) } })

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const tabs = computed(() => props.data?.contents || [])
const currentTab = ref(0)

const switchTab = (i) => {
  if (i !== currentTab.value) currentTab.value = i
}

const onSwiperChange = (e) => {
  currentTab.value = e.detail.current
}

const onGoodsTap = (item) => {
  uni.showToast({ title: '跳转: ' + (item?.name || ''), icon: 'none' })
}
</script>

<style scoped>
/* ===== tab 滚动区 (sticky + 灰底) ===== */
.rankingList {
  width: 100%;
}

.scroll-view_H {
  width: 100%;
  box-sizing: border-box;
  white-space: nowrap;
  /* position: sticky;
  top: 0; */
  z-index: 99;
}

.tabs-scroll-box {
  display: flex;
  white-space: nowrap;
  padding-bottom: 12rpx;
}

.tabs-scroll-item {
  display: inline-block;
  text-align: center;
  font-size: 28rpx;
  line-height: 42rpx;
  padding: 12rpx 32rpx;
  margin-left: 16rpx;
  color: #333;
  position: relative;
  transition: color 0.25s, font-weight 0.25s;
}

.tabs-scroll-item:first-child {
  margin-left: 0;
}

/* 激活态 */
.tabsActive {
  color: #241DC2;
  font-weight: 700;
  position: relative;
}

/* 激活装饰: 黄色小圆角方块 */
.tabsActive .activeBg {
  width: 44rpx;
  height: 24rpx;
  background: #FFD01C;
  border-radius: 4rpx 16rpx 4rpx 4rpx;
  position: absolute;
  top: 60%;
  left: 85%;
  transform: translate(-50%, -50%);
  z-index: -1;
}

/* ===== swiper ===== */
.rankingSwiper {
  height: 930rpx;
}

.ranking-swiper-cont {
  width: 580rpx;
  border-radius: 10rpx 60rpx 10rpx 10rpx;
  overflow: hidden;
  background: #fff;
  display: inline-block;
  vertical-align: top;
}

/* ===== 顶部装饰区 ===== */
.ranking-itemTop {
  display: flex;
  height: 140rpx;
  align-items: center;
  padding-left: 22rpx;
  position: relative;
}

.ranking-itemTop-img {
  width: 64rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.ranking-itemTop-textBox {
  margin-left: 14rpx;
  display: flex;
  flex-direction: column;
}

.ranking-itemTop-text {
  color: #111;
  font-size: 24rpx;
  font-weight: 400;
  line-height: 36rpx;
}

.ranking-itemTop-title {
  line-height: 54rpx;
  color: #111;
  font-size: 36rpx;
  font-weight: 700;
}

/* ===== 商品列表 ===== */
.ranking-swiperList {
  padding: 32rpx 16rpx;
  box-sizing: border-box;
}

.ranking-item {
  margin-bottom: 36rpx;
  display: flex;
}

.ranking-item-imgBox {
  width: 218rpx;
  height: 218rpx;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.ranking-item-img {
  width: 218rpx;
  height: 218rpx;
  border-radius: 10rpx;
}

.ranking-item-right {
  margin-left: 24rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.ranking-item-title {
  color: #111;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 42rpx;
  min-height: 68rpx;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ranking-item-priceBox {
  display: flex;
  align-items: center;
  margin-top: 16rpx;
}

.ranking-item-price {
  display: flex;
  align-items: baseline;
  color: #241DC2;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1;
}

.ranking-item-price-yen {
  color: #241DC2;
  font-size: 20rpx;
  font-weight: 700;
}

.ranking-item-original {
  color: #999;
  font-size: 20rpx;
  font-weight: 400;
  text-decoration-line: line-through;
  padding-left: 6rpx;
}

.ranking-item-original-yen {
  color: #999;
}

.ranking-item-member {
  margin-top: 8rpx;
  display: flex;
  min-height: 32rpx;
}

.ranking-empty {
  padding: 48rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}
</style>
