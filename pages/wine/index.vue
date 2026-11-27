﻿<template>
  <!-- A. 自定义导航栏 (fixed, 透明 → 白色渐变, scroll-animated 驱动) -->
  <custom-navbar title="酒库" :show-back="false" show-search scroll-animated :scroll-top="navScrollTop"
    :scroll-distance="bannerHeight - nav.navigationBarHeight" scroll-bg-color="#ffffff" search-placeholder="搜索酒品、活动..." />

  <!-- Skyline: type="custom" 开启 sticky-section / sticky-header 支持 -->
  <scroll-view type="custom" scroll-y class="wine-page" :scroll-into-view="outerScrollId" :scroll-into-view-offset="-94"
    scroll-with-animation :show-scrollbar="false" @scroll="onOuterScroll" :style="{ height: nav.windowHeight + 'px' }">

    <!-- B. 广告轮播图 (自然流, 在 sticky-section 之前) -->
    <swiper class="banner" autoplay circular indicator-dots indicator-color="rgba(255,255,255,0.4)"
      indicator-active-color="#fff">
      <swiper-item v-for="b in banners" :key="b.id">
        <image class="banner-img" :src="b.img" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- ========== sticky-section ==========
         sticky-header 吸顶到 nav.navigationBarHeight 下方, D 区内容继续滚在 header 下面
    -->
    <sticky-section>
      <!-- C. 配送 + 一级分类 (sticky-header 吸顶) -->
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

      <!-- D. 左右联动 (D1 JS manual sticky, D2 自然流) -->
      <view class="section-body">
        <!-- D1 placeholder: D1 变成 fixed 后占位, 防止 D2 布局跳动 -->
        <view v-if="d1Stuck" class="side-cats-ph" :style="{ height: bodyHeight + 'px' }" />

        <!-- D1: 左侧二级分类
             State A (banner 阶段, d1Stuck=false): 自然流, 无高度限制, scroll-y=false, 事件穿透给外层
             State B (C 吸顶后, d1Stuck=true): position:fixed, height=bodyHeight, scroll-y=true, catchtouchmove
        -->
        <scroll-view v-if="!d1ScrollYEnabled" scroll-y="false" :show-scrollbar="false" class="side-cats"
          :class="{ 'side-cats--fixed': d1Stuck }"
          :style="d1Stuck ? { top: stickyD1Top + 'px', height: bodyHeight + 'px' } : {}">
          <view v-for="(sub, i) in currentTopData.subCategories" :key="sub.id" class="side-cat"
            :class="{ active: activeSubIdx === i }" @tap="onSideCatTap(i)">
            {{ sub.name }}
          </view>
        </scroll-view>

        <scroll-view v-else scroll-y="true" :show-scrollbar="false" class="side-cats"
          :class="{ 'side-cats--fixed': d1Stuck }" :scroll-into-view="'side-' + activeSubIdx"
          :style="d1Stuck ? { top: stickyD1Top + 'px', height: bodyHeight + 'px' } : {}" scroll-with-animation
          @touchmove.stop.prevent>
          <view v-for="(sub, i) in currentTopData.subCategories" :key="sub.id" :id="'side-' + i" class="side-cat"
            :class="{ active: activeSubIdx === i }" @tap="onSideCatTap(i)">
            {{ sub.name }}
          </view>
        </scroll-view>

        <!-- D2: 右侧商品列表 (不滚, 内容自然流) -->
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

  <!-- E. 展开一级分类弹窗 (position:fixed, 不受 scroll-view 影响) -->
  <view v-if="showAllCats" class="cat-mask" @tap="showAllCats = false">
    <view class="cat-panel" @tap.stop>
      <view class="cat-panel-title">全部分类</view>
      <view class="cat-grid">
        <view v-for="(cat, i) in topCategories" :key="cat.id" class="cat-grid-item"
          :class="{ active: activeTopIdx === i }" @tap="onTopCatTap(i); showAllCats = false">
          {{ cat.name }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick, getCurrentInstance, onMounted } from 'vue'
import { getNavInfo } from '@/utils/nav'

const nav = getNavInfo()
const instance = getCurrentInstance()

// ========== 假数据 ==========
const banners = [
  { id: 1, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=750' },
  { id: 2, img: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=750' },
]

const topCategories = [
  { id: 'baijiu', name: '白酒' },
  { id: 'hongjiu', name: '红酒' },
  { id: 'yangjiu', name: '洋酒' },
  { id: 'pijiu', name: '啤酒' },
  { id: 'huangjiu', name: '黄酒' },
  { id: 'techan', name: '特产酒' },
]

const genProds = (prefix, count) =>
  Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i}`,
    name: `${prefix} 商品 ${i + 1}`,
    desc: `${500 + i * 100}ml`,
    price: 99 + i * 50,
    img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300',
  }))

const CATS = [
  ['茅台', '五粮液', '汾酒', '泸州老窖', '洋河', '剑南春', '西凤酒', '古井贡', '董酒', '习酒',
    '郎酒', '金沙', '酒鬼酒', '舍得', '水井坊', '今世缘', '口子窖', '迎驾贡', '牛栏山', '红星二锅头'],
  ['法国', '意大利', '西班牙', '智利', '澳大利亚', '美国', '阿根廷'],
  ['威士忌', '伏特加', '金酒', '朗姆酒', '龙舌兰', '清酒', '梅酒'],
  ['进口啤酒', '国产啤酒'],
  ['绍兴黄酒'],
  ['米酒', '果酒'],
]

const topCategoryData = Object.fromEntries(
  topCategories.map((cat, ci) => [
    cat.id,
    {
      name: cat.name,
      subCategories: CATS[ci].map((name, si) => ({
        id: `${cat.id}-${si}`,
        name,
        products: genProds(`${cat.id}-${si}`, 2 + si % 3),
      })),
    },
  ]),
)

// ========== 状态 ==========
const activeTopIdx = ref(0)
const activeSubIdx = ref(0)
const deliveryMode = ref('delivery')
const showAllCats = ref(false)

// ========== 测量 ==========
const sectionCHeight = ref(90)
const navScrollTop = ref(0)

const BANNER_RPX = 500
const bannerHeight = computed(() => nav.windowWidth * BANNER_RPX / 750)
const stickyD1Top = computed(() => nav.navigationBarHeight + sectionCHeight.value)
const bodyHeight = computed(() => nav.windowHeight - stickyD1Top.value)

// scrollTop 阈值: C 的底部到视口顶部
// scrollTop >= bannerHeight - nav.navigationBarHeight → C 开始吸顶 → D1 开始吸顶
const D1_STICK_THRESHOLD = computed(() => bannerHeight.value - nav.navigationBarHeight)

// d1Stuck 和 d1ScrollYEnabled 同步切换:
//   d1Stuck      = true  → D1 position:fixed (JS manual sticky)
//   d1ScrollYEnabled = true → D1 内部 scroll-y 开启 + catchtouchmove 截断
const d1Stuck = ref(false)
const d1ScrollYEnabled = ref(false)

const updateStickState = (scrollTop) => {
  const stuck = scrollTop >= D1_STICK_THRESHOLD.value
  d1Stuck.value = stuck
  d1ScrollYEnabled.value = stuck
}

// ========== 联动 ==========
const outerScrollId = ref('')
const groupScrollTops = ref([])
const TRIGGER_OFFSET = 10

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

// boundingClientRect 返回视口坐标 (相对于 scroll-view 可视区顶部)
const calcGroupTops = () => {
  uni.createSelectorQuery().in(instance)
    .selectAll('.product-group').boundingClientRect()
    .exec((res) => {
      const groups = res[0]
      groupScrollTops.value = groups?.length ? groups.map(r => r.top) : []
    })
}

const currentTopData = computed(() => {
  const key = topCategories[activeTopIdx.value]?.id
  return topCategoryData[key] || { subCategories: [] }
})

// scrollTop 驱动: sticky 切换 + 左栏联动
// threshold 用视口坐标, 与 boundingClientRect 的 r.top 同坐标系
const onOuterScroll = (e) => {
  const scrollTop = e.detail.scrollTop
  navScrollTop.value = scrollTop
  updateStickState(scrollTop)

  if (!groupScrollTops.value.length) return
  const threshold = stickyD1Top.value + TRIGGER_OFFSET
  let idx = 0
  for (let i = 0; i < groupScrollTops.value.length; i++) {
    if (groupScrollTops.value[i] <= threshold) idx = i
    else break
  }
  if (idx !== activeSubIdx.value) activeSubIdx.value = idx
}

const addCart = (p) => {
  uni.showToast({ title: `已加入 ${p.name}`, icon: 'none', duration: 800 })
}

// ========== 生命周期 ==========
onMounted(() => {
  uni.createSelectorQuery().in(instance).select('.section-c').boundingClientRect((rect) => {
    if (rect?.height) sectionCHeight.value = rect.height
    setTimeout(() => calcGroupTops(), 100)
  }).exec()
})
</script>

<style src="./wine.css" scoped></style>
