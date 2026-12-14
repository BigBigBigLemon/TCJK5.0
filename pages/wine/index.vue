<template>
  <custom-navbar title="酒库" :show-back="false" show-search scroll-animated :scroll-top="navScrollTop"
    :scroll-distance="100" scroll-bg-color="#ffffff" search-placeholder="试试搜索 送礼推荐" />

  <scroll-view type="custom" scroll-y class="wine-page" :scroll-into-view="outerScrollId" :scroll-into-view-offset="-94"
    scroll-with-animation :show-scrollbar="false" @scroll="onOuterScroll" :style="{ height: nav.windowHeight + 'px' }">

    <!-- B. banner -->
    <swiper class="banner" autoplay circular>
      <swiper-item v-for="b in banners" :key="b.id">
        <image class="banner-img" :src="b.img" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- C sticky + D body -->
    <sticky-section>
      <sticky-header :offset-top="nav.navigationBarHeight">
        <view class="section-c">
          <view class="delivery-bar">
            <view class="addr">
              <uni-icons type="location-filled" size="16" color="#241DC2" />
              <text class="addr-text">山西国际大厦店</text>
              <text class="addr-dist">距您 1.2km</text>
              <uni-icons type="right" size="12" color="#999" />
            </view>
            <view class="mode-switch">
              <view class="mode-item" :class="{ active: deliveryMode === 'pickup' }" @tap="deliveryMode = 'pickup'">自取
              </view>
              <view class="mode-item" :class="{ active: deliveryMode === 'delivery' }" @tap="deliveryMode = 'delivery'">
                配送</view>
            </view>
          </view>
          <view class="top-cats">
            <scroll-view scroll-x class="top-cats-scroll" :show-scrollbar="false">
              <view v-for="(cat, i) in topCategories" :key="cat.id" class="top-cat"
                :class="{ active: activeTopIdx === i }" @tap="onTopCatTap(i)">
                <text>{{ cat.name }}</text>
                <view v-if="activeTopIdx === i" class="top-cat-bar" />
              </view>
            </scroll-view>
            <view class="expand-btn" @tap="showAllCats = true">
              <uni-icons type="bars" size="16" color="#333" />
            </view>
          </view>
        </view>
      </sticky-header>

      <!-- D body -->
      <view class="section-body">
        <view v-if="d1Stuck" class="side-cats-ph" :style="{ height: bodyHeight + 'px' }" />

        <scroll-view scroll-y="true" type="list" :show-scrollbar="false" class="side-cats"
          :class="{ 'side-cats--fixed': d1Stuck }"
          :style="{ height: bodyHeight + 'px', ...(d1Stuck ? { top: stickyD1Top + 4 + 'px' } : {}) }"
          :scroll-into-view="'side-' + activeSubIdx" scroll-with-animation @touchmove.stop.prevent>
          <view v-for="(sub, i) in currentTopData.subCategories" :key="sub.id" :id="'side-' + i" class="side-cat"
            :class="{ active: activeSubIdx === i }" @tap="onSideCatTap(i)">
            {{ sub.name }}
          </view>
        </scroll-view>

        <view class="product-list">
          <view v-for="(sub, gi) in currentTopData.subCategories" :key="sub.id" :id="'group-' + gi"
            class="product-group" :style="{ scrollMarginTop: stickyD1Top + 'px' }">
            <view class="group-title">{{ sub.name }}</view>
            <view v-for="p in sub.products" :key="p.id" class="product-card">
              <image class="product-img" :src="p.img" mode="aspectFill" />
              <view class="product-info">
                <text class="product-name">{{ p.name }}</text>
                <text class="product-desc">{{ p.desc }}</text>
                <view class="product-bottom">
                  <text class="product-price">¥{{ p.price }}</text>
                  <view class="add-btn" @tap.stop="addCart(p)">+</view>
                </view>
              </view>
            </view>
          </view>
          <view class="product-list-bottom" />
        </view>
      </view>
    </sticky-section>
  </scroll-view>

  <!-- E. 展开分类 -->
  <view v-if="showAllCats" class="cat-mask" @tap="showAllCats = false">
    <view class="cat-panel" @tap.stop>
      <view class="cat-panel-title">全部分类</view>
      <view class="cat-grid">
        <view v-for="(cat, i) in topCategories" :key="cat.id" class="cat-grid-item"
          :class="{ active: activeTopIdx === i }" @tap="(onTopCatTap(i), showAllCats = false)">{{ cat.name }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick, getCurrentInstance, onMounted } from 'vue'
import { getNavInfo } from '@/utils/nav'

const nav = getNavInfo()
const instance = getCurrentInstance()

// ===== 数据 =====
const IMG = 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300'
const banners = [
  { id: 1, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=750' },
  { id: 2, img: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=750' },
]
const topCategories = [
  { id: 'baijiu', name: '白酒' },
  { id: 'hongjiu', name: '红酒' },
  { id: 'yangjiu', name: '洋酒' },
  { id: 'pijiu', name: '啤酒' },
]
const CATS = [
  ['茅台', '五粮液', '汾酒', '泸州老窖', '洋河', '剑南春', '西凤酒', '古井贡', '董酒', '习酒'],
  ['法国', '意大利', '西班牙', '智利', '澳大利亚', '美国', '阿根廷'],
  ['威士忌', '伏特加', '金酒', '朗姆酒', '龙舌兰', '清酒', '梅酒'],
  ['进口啤酒', '国产啤酒'],
]
const makeProducts = (prefix, count) =>
  Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i}`,
    name: `${prefix} 商品 ${i + 1}`,
    desc: `${500 + i * 100}ml`,
    price: 99 + i * 50,
    img: IMG,
  }))
const topCategoryData = Object.fromEntries(
  topCategories.map((cat, ci) => [
    cat.id,
    {
      name: cat.name,
      subCategories: CATS[ci].map((name, si) => ({
        id: `${cat.id}-${si}`,
        name,
        products: makeProducts(`${cat.id}-${si}`, 2 + si % 3),
      })),
    },
  ]),
)

// ===== 状态 =====
const activeTopIdx = ref(0)
const activeSubIdx = ref(0)
const deliveryMode = ref('delivery')
const showAllCats = ref(false)
const navScrollTop = ref(0)
const d1Stuck = ref(false)

// ===== 测量 & 计算 =====
const sectionCHeight = ref(90)
const bannerHeight = computed(() => nav.windowWidth * 500 / 750)
const stickyD1Top = computed(() => nav.navigationBarHeight + sectionCHeight.value)
const bodyHeight = computed(() => nav.windowHeight - stickyD1Top.value)
const D1_STICK_THRESHOLD = computed(() => bannerHeight.value - nav.navigationBarHeight)
const currentTopData = computed(() =>
  topCategoryData[topCategories[activeTopIdx.value]?.id] || { subCategories: [] }
)

// ===== 滚动联动 =====
const outerScrollId = ref('')
const groupScrollTops = ref([])
const onOuterScroll = (e) => {
  const st = e.detail.scrollTop
  navScrollTop.value = st
  d1Stuck.value = st >= D1_STICK_THRESHOLD.value

  if (!groupScrollTops.value.length) return
  const threshold = stickyD1Top.value + 10
  let idx = 0
  for (let i = 0; i < groupScrollTops.value.length; i++) {
    if (groupScrollTops.value[i] <= threshold) idx = i
    else break
  }
  if (idx !== activeSubIdx.value) activeSubIdx.value = idx
}

// ===== 事件 =====
const onTopCatTap = (i) => {
  if (i === activeTopIdx.value) return
  activeTopIdx.value = i
  activeSubIdx.value = 0
  outerScrollId.value = ''
  nextTick(calcGroupTops)
}
const onSideCatTap = (i) => {
  activeSubIdx.value = i
  outerScrollId.value = ''
  nextTick(() => { outerScrollId.value = 'group-' + i })
}
const calcGroupTops = () => {
  uni.createSelectorQuery().in(instance)
    .selectAll('.product-group').boundingClientRect()
    .exec((res) => {
      const groups = res[0]
      groupScrollTops.value = groups?.length ? groups.map(r => r.top) : []
    })
}
const addCart = (p) => {
  uni.showToast({ title: `已加入 ${p.name}`, icon: 'none', duration: 800 })
}

// ===== 生命周期 =====
onMounted(() => {
  uni.createSelectorQuery().in(instance).select('.section-c').boundingClientRect((rect) => {
    if (rect?.height) sectionCHeight.value = rect.height
    setTimeout(() => calcGroupTops(), 100)
  }).exec()
})
</script>

<style scoped>
.wine-page {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #f5f5f7;
  box-sizing: border-box;
}

/* B banner */
.banner {
  width: 100%;
  height: 500rpx;
}

.banner-img {
  width: 100%;
  height: 100%;
}

/* C section-c sticky */
.section-c {
  z-index: 100;
  background: #fff;
}

.delivery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.addr {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex: 1;
  overflow: hidden;
}

.addr-text {
  font-size: 28rpx;
  font-weight: 500;
  color: #222;
  white-space: nowrap;
}

.addr-dist {
  font-size: 22rpx;
  color: #999;
  margin-left: 4rpx;
  white-space: nowrap;
}

.mode-switch {
  display: flex;
  background: #f5f5f7;
  border-radius: 30rpx;
  padding: 4rpx;
  flex-shrink: 0;
}

.mode-item {
  padding: 10rpx 24rpx;
  font-size: 24rpx;
  color: #666;
  border-radius: 26rpx;
  transition: all 0.2s;
}

.mode-item.active {
  background: #fff;
  color: #241DC2;
  font-weight: 500;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
}

.top-cats {
  display: flex;
  align-items: center;
  padding: 0 16rpx;
  height: 88rpx;
}

.top-cats-scroll {
  flex: 1;
  white-space: nowrap;
}

.top-cat {
  display: inline-block;
  padding: 0 24rpx;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 28rpx;
  color: #666;
  position: relative;
  transition: color 0.2s;
}

.top-cat.active {
  color: #222;
  font-weight: 600;
  font-size: 30rpx;
}

.top-cat-bar {
  position: absolute;
  bottom: 12rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 36rpx;
  height: 6rpx;
  background: #241DC2;
  border-radius: 3rpx;
}

.expand-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 8rpx;
  border-left: 1rpx solid #eee;
  flex-shrink: 0;
}

/* D section-body */
.section-body {
  display: flex;
  background: #f5f5f7;
}

.side-cats-ph {
  width: 180rpx;
  flex-shrink: 0;
}

.side-cats {
  width: 180rpx;
  background: #fff;
  flex-shrink: 0;
  z-index: 99;
}

.side-cats.side-cats--fixed {
  position: fixed;
  left: 0;
  z-index: 99;
}

.side-cat {
  padding: 28rpx 16rpx;
  font-size: 24rpx;
  color: #666;
  text-align: center;
  position: relative;
  border-left: 6rpx solid transparent;
  transition: all 0.2s;
}

.side-cat.active {
  background: #f5f5f7;
  color: #241DC2;
  font-weight: 600;
  border-left-color: #241DC2;
  font-size: 26rpx;
}

/* D2 product */
.product-list {
  flex: 1;
}

.product-list-bottom {
  height: 50rpx;
}

.product-group {
  padding: 0 24rpx;
}

.group-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #222;
  padding: 24rpx 0 16rpx;
}

.product-card {
  display: flex;
  gap: 16rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #eee;
}

.product-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
  background: #eee;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.product-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-desc {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx;
}

.product-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-price {
  font-size: 32rpx;
  color: #e4393c;
  font-weight: 600;
}

.add-btn {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #241DC2;
  color: #fff;
  font-size: 32rpx;
  line-height: 40rpx;
  text-align: center;
  font-weight: 300;
}

/* E cat expand popup */
.cat-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 999;
}

.cat-panel {
  position: absolute;
  top: 0;
  right: 0;
  width: 520rpx;
  height: 100%;
  background: #fff;
  padding: 40rpx 32rpx;
  box-sizing: border-box;
}

.cat-panel-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #222;
  margin-bottom: 32rpx;
}

.cat-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.cat-grid-item {
  width: calc((100% - 40rpx) / 3);
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background: #f5f5f7;
  border-radius: 12rpx;
  font-size: 26rpx;
  color: #666;
}

.cat-grid-item.active {
  background: #241DC2;
  color: #fff;
}
</style>
