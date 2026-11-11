<template>

  <!-- ========== A. 自定义导航栏 (fixed, 透明 → 白色渐变, 由 scroll-view 驱动) ========== -->
  <custom-navbar title="酒库" :show-back="false" show-search scroll-animated
    :scroll-top="navScrollTop" :scroll-distance="bannerHeight"
    scroll-bg-color="#ffffff" search-placeholder="搜索酒品、活动..." />

  <!-- ========== 单一滚动容器 ========== 
       整个页面只有这一个 scroll-view scroll-y, B 自然滚上去, C sticky 吸顶, D 填满剩余空间
       D2 商品列表不自己滚, 内容自然流, 联动靠外部 scroll-into-view + @scroll 实现
       D1 左侧分类保留小区域独立滚动, 不抢大手势
  -->
  <scroll-view scroll-y class="wine-page"
    :scroll-into-view="outerScrollId"
    scroll-with-animation
    @scroll="onOuterScroll"
    :style="{ height: win.windowHeight + 'px' }">

    <!-- B. 广告轮播图 (A 初始透明, 叠在 B 上方) -->
    <swiper class="banner" autoplay circular indicator-dots indicator-color="rgba(255,255,255,0.4)" indicator-active-color="#fff">
      <swiper-item v-for="b in banners" :key="b.id">
        <image class="banner-img" :src="b.img" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- C. 配送 + 一级分类 (sticky 吸顶到 A 下方) -->
    <view class="section-sticky section-c" :style="{ top: nav.navHeight + 'px' }">
      <!-- C1: 地址门店 + 配送方式 -->
      <view class="delivery-bar">
        <view class="addr">
          <uni-icons type="location-filled" size="16" color="#241DC2" />
          <text class="addr-text">山西国际大厦店</text>
          <text class="addr-dist">距您 1.2km</text>
          <uni-icons type="right" size="12" color="#999" />
        </view>
        <view class="mode-switch">
          <view class="mode-item" :class="{ active: deliveryMode === 'pickup' }"
            @tap="deliveryMode = 'pickup'">自取</view>
          <view class="mode-item" :class="{ active: deliveryMode === 'delivery' }"
            @tap="deliveryMode = 'delivery'">配送</view>
        </view>
      </view>

      <!-- C2: 一级分类横向 scroll-view -->
      <view class="top-cats">
        <scroll-view scroll-x class="top-cats-scroll" show-scrollbar="false">
          <view v-for="(cat, i) in topCategories" :key="cat.id"
            class="top-cat" :class="{ active: activeTopIdx === i }"
            @tap="onTopCatTap(i)">
            <text>{{ cat.name }}</text>
            <view v-if="activeTopIdx === i" class="top-cat-bar" />
          </view>
        </scroll-view>
        <view class="expand-btn" @tap="showAllCats = true">
          <uni-icons type="bars" size="16" color="#333" />
        </view>
      </view>
    </view>

    <!-- D. 左右联动分类导航 (不固定高度, 跟着外部 scroll-view 一起滚)
         D1 position: sticky, 在 C 下方吸住, 高度 = 屏幕 - A - C - tabbar
         D2 普通 view, 不滚, 商品内容自然流
    -->
    <view class="section-body">

      <!-- D1: 左侧二级分类 (position: sticky, 独立 scroll-y, 窄条内滚) -->
      <scroll-view scroll-y class="side-cats side-cats--sticky"
        :scroll-into-view="'side-' + activeSubIdx"
        :style="{ top: stickyD1Top + 'px', height: bodyHeight + 'px' }"
        scroll-with-animation>
        <view v-for="(sub, i) in currentTopData.subCategories" :key="sub.id"
          :id="'side-' + i"
          class="side-cat" :class="{ active: activeSubIdx === i }"
          @tap="onSideCatTap(i)">
          {{ sub.name }}
        </view>
      </scroll-view>

      <!-- D2: 右侧商品列表 (普通 view, 不滚! 手势全给外部 scroll-view) -->
      <view class="product-list">
        <view v-for="(sub, gi) in currentTopData.subCategories" :key="sub.id"
          :id="'group-' + gi" class="product-group"
          :style="{ scrollMarginTop: stickyD1Top + 'px' }">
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
        <view style="height: 50rpx" />
      </view>
    </view>

    <!-- E. 展开一级分类弹窗 (fixed, 不受 scroll-view 影响) -->
    <view v-if="showAllCats" class="cat-mask" @tap="showAllCats = false">
      <view class="cat-panel" @tap.stop>
        <view class="cat-panel-title">全部分类</view>
        <view class="cat-grid">
          <view v-for="(cat, i) in topCategories" :key="cat.id"
            class="cat-grid-item" :class="{ active: activeTopIdx === i }"
            @tap="onTopCatTap(i); showAllCats = false">
            {{ cat.name }}
          </view>
        </view>
      </view>
    </view>

  </scroll-view>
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

// 一级分类 (C2) — 静态常量, 不会变 (假数据)
const TOP_CATEGORIES = [
  { id: 'baijiu', name: '白酒' },
  { id: 'hongjiu', name: '红酒' },
  { id: 'yangjiu', name: '洋酒' },
  { id: 'pijiu', name: '啤酒' },
  { id: 'huangjiu', name: '黄酒' },
  { id: 'techan', name: '特产酒' },
]
const topCategoryData = {
  baijiu: {
    name: '白酒',
    subCategories: [
      { id: 'moutai', name: '茅台', products: [
        { id: 1, name: '飞天茅台 53°', desc: '500ml 酱香型', price: 1499, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
        { id: 2, name: '茅台王子酒', desc: '500ml 酱香型', price: 268, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
        { id: 3, name: '贵州大曲', desc: '500ml 酱香型', price: 198, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
      ]},
      { id: 'wuliangye', name: '五粮液', products: [
        { id: 4, name: '普五 52°', desc: '500ml 浓香型', price: 1099, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
        { id: 5, name: '五粮春', desc: '450ml 浓香型', price: 328, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
      ]},
      { id: 'fenjiu', name: '汾酒', products: [
        { id: 6, name: '青花汾酒 30', desc: '500ml 清香型', price: 698, img: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=300' },
        { id: 7, name: '老白汾 10', desc: '475ml 清香型', price: 168, img: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=300' },
      ]},
    ]
  },
  hongjiu: {
    name: '红酒',
    subCategories: [
      { id: 'france', name: '法国', products: [
        { id: 8, name: '拉菲传奇波尔多', desc: '750ml', price: 188, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
        { id: 9, name: '拉图嘉利', desc: '750ml', price: 368, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
      ]},
      { id: 'italy', name: '意大利', products: [
        { id: 10, name: '宝格丽干红', desc: '750ml', price: 128, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
      ]},
      { id: 'spain', name: '西班牙', products: [
        { id: 11, name: '菲斯奈特干红', desc: '750ml', price: 98, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
        { id: 12, name: '里奥哈精选', desc: '750ml', price: 258, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
        { id: 13, name: '杜罗河谷陈酿', desc: '750ml', price: 428, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
      ]},
    ]
  },
  yangjiu: {
    name: '洋酒',
    subCategories: [
      { id: 'whisky', name: '威士忌', products: [
        { id: 14, name: '芝华士 12年', desc: '700ml', price: 268, img: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=300' },
        { id: 15, name: '尊尼获加黑方', desc: '700ml', price: 228, img: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=300' },
      ]},
      { id: 'vodka', name: '伏特加', products: [
        { id: 16, name: '绝对伏特加', desc: '700ml', price: 138, img: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=300' },
      ]},
    ]
  },
  pijiu: {
    name: '啤酒',
    subCategories: [
      { id: 'import', name: '进口啤酒', products: [
        { id: 17, name: '德国黑啤 500ml', desc: '500ml × 24罐', price: 128, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
      ]},
      { id: 'domestic', name: '国产啤酒', products: [
        { id: 18, name: '青岛经典', desc: '500ml × 12罐', price: 68, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
        { id: 19, name: '哈尔滨白啤', desc: '500ml × 12罐', price: 58, img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=300' },
      ]},
    ]
  },
  huangjiu: {
    name: '黄酒',
    subCategories: [
      { id: 'shaoxing', name: '绍兴黄酒', products: [
        { id: 20, name: '古越龙山 三年陈', desc: '500ml', price: 88, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
      ]},
    ]
  },
  techan: {
    name: '特产酒',
    subCategories: [
      { id: 'rice', name: '米酒', products: [
        { id: 21, name: '客家糯米酒', desc: '1000ml', price: 68, img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300' },
      ]},
    ]
  },
}

const activeTopIdx = ref(0)
const deliveryMode = ref('delivery')
const showAllCats = ref(false)

const currentTopData = computed(() => {
  const key = TOP_CATEGORIES[activeTopIdx.value]?.id
  return topCategoryData[key] || { subCategories: [] }
})

// ========== 动态测量高度 ==========
// scroll-view position:fixed top:0, 从 page y=0 开始
const win = uni.getWindowInfo()
const sectionCHeight = ref(90)   // C 区真实高度, onMounted 后测量
const navScrollTop = ref(0)      // 同步给 custom-navbar, 驱动背景色渐变

const BANNER_RPX = 500
const bannerHeight = computed(() => win.windowWidth * BANNER_RPX / 750)

// D1 sticky 的 top = navHeight + sectionCHeight (贴 C 下方)
const stickyD1Top = computed(() => nav.navHeight + sectionCHeight.value)

// bodyHeight = 屏幕 - stickyD1Top (D1 吸顶后剩余高度)
const bodyHeight = computed(() => win.windowHeight - stickyD1Top.value)

// ========== D 区左右联动核心 ==========
const activeSubIdx = ref(0)
const outerScrollId = ref('')
const groupScrollTops = ref([])
const TRIGGER_OFFSET = 10

// ========== 方法 ==========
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

// 计算每个 group 在 scroll-view 里的 Y (空分类时显式清空, 防止残留上一次的值)
const calcGroupTops = () => {
  uni.createSelectorQuery().in(instance)
    .selectAll('.product-group').boundingClientRect()
    .exec((res) => {
      const groups = res[0]
      groupScrollTops.value = groups?.length ? groups.map(r => r.top) : []
    })
}

// 外层 scroll 驱动导航栏渐变 + 左栏联动高亮
const onOuterScroll = (e) => {
  const scrollTop = e.detail.scrollTop
  navScrollTop.value = scrollTop
  if (!groupScrollTops.value.length) return
  const threshold = scrollTop + stickyD1Top.value + TRIGGER_OFFSET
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
