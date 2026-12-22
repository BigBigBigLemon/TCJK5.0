<template>
  <custom-navbar title="酒库" :show-back="false" show-search :bg-color="navbarBgColor" :needPlaceholder="false"
    search-placeholder="试试搜索 送礼推荐" />

  <swiper class="banner" autoplay circular>
    <swiper-item v-for="(b, bi) in (appStore.initData?.topOrderPageAdvs)" :key="bi">
      <image class="banner-img" :src="b.picUrl" mode="heightFix" />
    </swiper-item>
  </swiper>

  <view class="wine-sheet" :class="{ 'wine-sheet--animating': animating, 'wine-sheet--expanded': isSheetExpanded }"
    :style="{ top: sheetTop + 'px' }" @touchstart="onSheetTouchStart" @touchmove="onSheetTouchMove"
    @touchend="onSheetTouchEnd" @touchcancel="onSheetTouchEnd">
    <view class="sheet-handle">
      <view class="handle-bar" />
    </view>
    <view class="section-c">
      <view class="delivery-bar">
        <view class="addr" @click="onAddressTap">
          <!-- 上半: 位置 + 地址/门店名 + 箭头 -->
          <view class="addr-top">
            <uni-icons type="location" size="16" color="#111111" />
            <template v-if="deliveryMode === 'delivery'">
              <text class="addr-text">{{ displayAddress }}</text>
            </template>
            <template v-else>
              <text class="addr-text">{{ currentDepot?.name || '选择门店' }}</text>
            </template>
            <uni-icons type="right" size="12" color="#000" />
            <text v-if="deliveryMode === 'delivery'" class="addr-store">{{ currentDepot?.shortName || '001' }}</text>
          </view>
          <!-- 下半: tag + 配送/自取信息 -->
          <view class="addr-bottom">
            <text class="addr-tag">{{ deliveryMode === 'delivery' ? '配送' : '自取' }}</text>
            <text v-if="deliveryMode === 'delivery'" class="addr-info">
              <text class="addr-count">{{ currentDepot.durationCount }}单&nbsp;</text>配送中
              <text v-if="currentDepot?.deliveriesTime">&nbsp;预计{{ currentDepot.deliveriesTime }}</text>
            </text>
            <text v-else class="addr-info">{{ pickupAddress }}</text>
          </view>
        </view>
        <view class="mode-switch" data-interactive>
          <view class="mode-slider" :class="{ 'mode-slider-right': deliveryMode === 'delivery' }"></view>
          <view class="mode-item" :class="{ active: deliveryMode === 'pickup' }" @tap="deliveryMode = 'pickup'">自取
          </view>
          <view class="mode-item" :class="{ active: deliveryMode === 'delivery' }" @tap="deliveryMode = 'delivery'">配送
          </view>
        </view>
      </view>
      <view class="top-cats">
        <scroll-view scroll-x class="top-cats-scroll" :scroll-left="topScrollLeft" data-interactive
          scroll-with-animation>
          <view v-for="(cat, i) in topCategories" :key="cat.id" class="top-cat" :id="'top-' + i"
            :class="{ active: activeTopIdx === i }" @tap="onTopCatTap(i)">
            <image class="top-cat-img" :src="cat.logo" mode="aspectFit" />
            <text class="top-cat-name">{{ cat.name }}</text>
          </view>
        </scroll-view>
        <view class="expand-btn" @tap="showAllCats = true" data-interactive>
          <text>展\n开</text>
          <uni-icons type="down" size="14" color="#333" />
        </view>
      </view>

    </view>
    <view class="section-body" data-interactive>
      <scroll-view scroll-y class="side-cats" :scroll-into-view="'side-' + activeSubIdx" scroll-with-animation>
        <view v-for="(brand, i) in productStore.productList" :key="brand.id" :id="'side-' + i" class="side-cat"
          :class="{ active: activeSubIdx === i }" @tap="onSideCatTap(i)">{{ brand.name }}</view>
        <view class="side-cats-bottom"></view>
      </scroll-view>
      <scroll-view scroll-y class="product-list" :scroll-into-view="d2ScrollId" scroll-with-animation
        @scroll="onProductScroll">
        <view v-for="(p, i) in productStore.productList" :key="p.id" :id="'group-' + i" class="product-group">
          <view class="group-title">{{ p.name }}</view>
          <goods-item v-for="item in (p.products || [])" :key="item.productId" :item="item" @add-cart="openSku" />
        </view>
        <view class="product-list-bottom" />
      </scroll-view>
    </view>
  </view>

  <view v-if="showAllCats" class="cat-mask" @tap="showAllCats = false" />
  <view v-if="showAllCats" class="cat-panel" :style="{ top: panelTop + 'px' }" @tap.stop>
    <view class="cat-panel-title">全部分类</view>
    <view class="cat-grid">
      <view v-for="(cat, i) in topCategories" :key="cat.id" class="cat-grid-item"
        :class="{ active: activeTopIdx === i }" @tap="(onTopCatTap(i), showAllCats = false)">
        <image class="cat-grid-img" :src="cat.logo" mode="aspectFit" />
        <text class="cat-grid-name">{{ cat.name }}</text>
      </view>
    </view>
    <view class="cat-btn" @tap="showAllCats = false">
      <text>点击收起</text>
      <uni-icons type="up" size="14" color="#333" />
    </view>
  </view>

  <!-- 购物车结算栏 -->
  <dialog-cart :delivery-mode="deliveryMode" :common-params="cartCommonParams"
    @checkout="uni.navigateTo({ url: '/pages_takeout/confirmOrder/index' })" @open-sku="openSku" />

  <!-- SKU 规格弹层 (常驻, 保留上次规格选择状态) -->
  <dialog-sku v-model:show="skuVisible" :sku-detail="currentItem" :common-params="cartCommonParams" />
</template>

<script setup>
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { getNavInfo } from '@/utils/nav'
import { navigate } from '@/utils'
import { useAddressStore } from '@/store/address'
import { useAppStore } from '@/store/app'
import { useCartStore } from '@/store/cart'
import { useDepotStore } from '@/store/depot'
import { useLocateStore } from '@/store/locate'
import { useProductStore } from '@/store/product'
import { useUserStore } from '@/store/user'

const addressStore = useAddressStore()
const locateStore = useLocateStore()
const depotStore = useDepotStore()
const productStore = useProductStore()
const userStore = useUserStore()
const cartStore = useCartStore()

const appStore = useAppStore()
const nav = getNavInfo()

// ===== 状态 (brandStock 接口返回后填充) =====
const topCategories = ref([])
const topCategoryData = ref({})

// ===== 常量 =====
const _r = (uni.getSystemInfoSync().windowWidth || 375) / 750
const sheetTopMin = nav.navigationBarHeight
const sheetTopMax = Math.round(490 * _r)
const SHEET_RANGE = sheetTopMax - sheetTopMin
const VEL_THRESHOLD = 0.3
const DRAG_THRESHOLD = 5

// ===== 状态 =====
const sheetTop = ref(sheetTopMax)
const animating = ref(false)
const activeTopIdx = ref(0)
const activeSubIdx = ref(0)
const deliveryMode = ref('delivery')
const showAllCats = ref(false)
const panelTop = ref(0)
const topScrollLeft = ref(0)
const d2ScrollId = ref('')
let d2GroupYs = [], d2Animating = false, _lastHighlightIdx = -1
const navbarBgColor = computed(() => {
  const ratio = SHEET_RANGE > 0 ? 1 - (sheetTop.value - sheetTopMin) / SHEET_RANGE : 1
  const alpha = Math.round(Math.max(0, Math.min(1, ratio)) * 255)
  return `rgba(255,255,255,${alpha / 255})`
})
const isSheetExpanded = computed(() => Math.abs(sheetTop.value - sheetTopMin) < 1)

// ===== 门店信息 =====
/** 判断对象是否为空 (无 key) — 空对象 `{}` 是 truthy, `||` 不会 fallback */
const isEmptyObj = (o) => !o || typeof o !== 'object' || !Object.keys(o).length

const currentDepot = computed(() => {
  const isDelivery = deliveryMode.value === 'delivery'
  const { chosenDeliveryDepot, chosenPickupDepot, recommendDepot } = depotStore
  const first = isDelivery ? chosenDeliveryDepot : chosenPickupDepot
  if (!isEmptyObj(first)) {
    return first
  }
  if (!isEmptyObj(recommendDepot)) {
    return recommendDepot
  }
  return null
})
const pickupAddress = computed(() => {
  const addr = currentDepot.value?.address || ''
  if (!addr) return ''
  const idx = addr.indexOf('市')
  return idx > -1 ? addr.slice(idx + 1) : addr
})
const displayAddress = computed(() => {
  const raw = addressStore.chosenAddress?.addressName
  if (raw) return raw.split('&&')[0]
  return locateStore.currentAddress || '未开启定位权限'
})
const cartCommonParams = computed(() => ({
  depotCode: currentDepot.value?.depotCode || '',
  memberId: userStore.memberId || '',
  cartModel: 'MALL',
  channel: 'WXA',
}))

// ===== SKU 弹层状态 =====
const skuVisible = ref(false)
const currentItem = ref(null)

// ===== Sheet 拖拽 =====
let _startY = 0, _startTop = 0, _startTime = 0, _dragging = false, _skipTouch = false
const _isInteractive = (e) => (e.path || []).some(n => n.dataset && n.dataset.interactive !== undefined)

const onSheetTouchStart = (e) => {
  _skipTouch = _isInteractive(e)
  if (_skipTouch) return
  showAllCats.value = false  // 拖拽 sheet 时关闭分类面板
  animating.value = false
  _startY = e.touches[0].clientY
  _startTop = sheetTop.value
  _startTime = Date.now()
  _dragging = false
}

const onSheetTouchMove = (e) => {
  if (_skipTouch) return
  const dy = e.touches[0].clientY - _startY
  if (Math.abs(dy) < DRAG_THRESHOLD) return
  _dragging = true
  sheetTop.value = Math.max(sheetTopMin, Math.min(sheetTopMax, _startTop + dy))
}

const onSheetTouchEnd = (e) => {
  if (_skipTouch || !_dragging) return
  animating.value = true
  const dy = e.changedTouches[0].clientY - _startY
  const velocity = dy / Math.max(1, Date.now() - _startTime)
  const center = (sheetTopMin + sheetTopMax) / 2
  const targetTop = velocity < -VEL_THRESHOLD ? sheetTopMin
    : velocity > VEL_THRESHOLD ? sheetTopMax
      : (sheetTop.value < center ? sheetTopMin : sheetTopMax)
  sheetTop.value = targetTop
  setTimeout(() => { animating.value = false }, 300)
}

// ===== D2→D1 联动 =====
const onProductScroll = (e) => {
  const top = e.detail.scrollTop
  if (!d2GroupYs.length || d2Animating) return
  let idx = 0
  for (let i = 0; i < d2GroupYs.length; i++) {
    if (d2GroupYs[i] <= top + 1) idx = i; else break
  }
  if (idx !== _lastHighlightIdx) {
    _lastHighlightIdx = idx
    activeSubIdx.value = idx
  }
}

// ===== fetchProductList 参数构造 =====
const _buildProductParams = (categoryId) => ({
  keyword: '',
  fields: [],
  categoryId,
  sort: 'DEFAULT_SORT',
  page: 0,
  pageSize: 10000,
  depotProduct: false,
  type: 1,
  appChannel: 'WXA',
  searchChannel: 'WXA',
  stockChannel: 'NORMAL',
  userFirstOrder: false,
})

// ===== 事件 =====
const _resetD2Anim = () => { d2Animating = true; setTimeout(() => { d2Animating = false }, 500) }

const onTopCatTap = async (i) => {
  if (i === activeTopIdx.value) return
  activeTopIdx.value = i; activeSubIdx.value = 0; _lastHighlightIdx = 0
  d2ScrollId.value = ''
  const catId = topCategories.value[i]?.id
  if (catId) {
    try { await productStore.fetchProductList(_buildProductParams(catId)) } catch (_) { }
  }
  _resetD2Anim()
  nextTick(() => { d2ScrollId.value = 'group-0'; calcD2GroupYs() })
}

/** 让 top-cats-scroll 选中项居中显示 */
const scrollTopCatToCenter = (idx) => {
  nextTick(() => {
    uni.createSelectorQuery()
      .select('.top-cats-scroll').boundingClientRect()
      .select('#top-' + idx).boundingClientRect()
      .exec((res) => {
        const [container, target] = res
        if (!container || !target) return
        const center = target.left + target.width / 2 - container.width / 2
        topScrollLeft.value = Math.max(0, Math.round(center))
      })
  })
}

const onSideCatTap = (i) => {
  activeSubIdx.value = i; _lastHighlightIdx = i
  d2ScrollId.value = ''
  _resetD2Anim()
  nextTick(() => { d2ScrollId.value = 'group-' + i })
}

const calcD2GroupYs = () => {
  nextTick(() => {
    uni.createSelectorQuery()
      .select('.product-list').boundingClientRect()
      .selectAll('.product-group').boundingClientRect()
      .exec((res) => {
        const [d2, groups] = res
        if (!d2 || !groups?.length) return
        d2GroupYs = groups.map(g => Math.round(g.top - d2.top))
      })
  })
}

const onAddressTap = () => {
  if (deliveryMode.value === 'delivery') {
    // 跳转变更收货地址信息
    uni.navigateTo({ url: '/pages-sub/user/address/selectAddress' })
  } else if (deliveryMode.value === 'pickup') {
    // 跳转变更自提门店信息
    uni.navigateTo({ url: '/pages-sub/store/list?mode=select' })
  }
}
const openSku = (item) => {
  currentItem.value = item
  skuVisible.value = true
}

// ===== brandStock → topCategories + topCategoryData 映射 =====
// 接口返回: [{ id, name, maxNumber, brands: [{ id, name, sub }] }]
const _mapBrandStock = (list) => {
  if (!Array.isArray(list) || !list.length) return { cats: [], data: {} }
  const cats = list.map(c => ({ id: c.id, name: c.name, logo: c.logo }))
  const data = Object.fromEntries(
    list.map(c => [c.id, {
      name: c.name,
      logo: c.logo,
      maxNumber: c.maxNumber,
      subCategories: (c.brands || []).map(b => ({
        id: b.id, name: b.name,
        products: b.sub || [],
      })),
    }])
  )
  return { cats, data }
}

/** 页面数据初始化 — 品牌库存 + 首类商品 + init 接口 + 购物车 */
const _loadPageData = async () => {
  const { loginLat, loginLon } = addressStore.currentAddress || {}
  const depotCode = currentDepot.value?.depotCode
  console.log('当前depotCode', depotCode)
  try {
    const [brandRes] = await Promise.allSettled([
      productStore.fetchBrandStock({ lat: loginLat, lon: loginLon, depotCode }),
      appStore.fetchInitByLocation(),
    ])
    if (brandRes.status === 'fulfilled') {
      const { cats, data } = _mapBrandStock(brandRes.value)
      topCategories.value = cats
      topCategoryData.value = data
      activeTopIdx.value = 0; activeSubIdx.value = 0; _lastHighlightIdx = 0
      const firstCatId = cats[0]?.id
      if (firstCatId) {
        try { await productStore.fetchProductList(_buildProductParams(firstCatId)) } catch (_) { }
      }
    }
  } catch (_) { }
  setTimeout(calcD2GroupYs, 300)

  if (userStore.isLogin) {
    try { await cartStore.fetchCartInfo({}, { commonParams: cartCommonParams.value }) } catch (_) { }
  }
}

onMounted(_loadPageData)

/** 门店变更 → 重新拉取品牌库存、init 接口、购物车 */
watch(() => currentDepot.value?.depotCode, (code, oldCode) => {
  if (code && code !== oldCode) _loadPageData()
})

/** 打开分类面板时, 计算 top-cats 在视口中的位置 (wine-sheet 可能处于展开/收起任一状态) */
watch(showAllCats, (v) => {
  if (!v) return
  nextTick(() => {
    uni.createSelectorQuery()
      .select('.top-cats').boundingClientRect()
      .exec((res) => {
        if (res[0]) panelTop.value = Math.round(res[0].top)
      })
  })
})

/** top-cats 选中项变化时自动居中 */
watch(activeTopIdx, (i) => {
  if (i >= 0) scrollTopCatToCenter(i)
})
</script>

<style scoped>
.banner {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  width: 100%;
  height: 500rpx;
  z-index: 1;
}

.banner-img {
  height: 100%;
}

.wine-sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  box-shadow: 0 -8rpx 24rpx rgba(0, 0, 0, .08);
  transition-property: top, border-top-left-radius, border-top-right-radius;
  transition-timing-function: cubic-bezier(.16, 1, .3, 1);
  transition-duration: 0
}

.wine-sheet--animating {
  transition-duration: 300ms
}

.wine-sheet--expanded {
  border-top-left-radius: 0;
  border-top-right-radius: 0
}

.wine-sheet--expanded .sheet-handle {
  border-top-left-radius: 0;
  border-top-right-radius: 0
}

.sheet-handle {
  flex-shrink: 0;
  height: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx
}

.handle-bar {
  width: 64rpx;
  height: 8rpx;
  border-radius: 4rpx;
  background: #ddd
}

.section-c {
  flex-shrink: 0;
  background: #fff
}

.delivery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
}

.addr {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  overflow: hidden
}

.addr-top {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #222;
  white-space: nowrap;
  overflow: hidden
}

.addr-text {
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
  max-width: 260rpx
}

.addr-store {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 32rpx;
  padding: 0 12rpx;
  margin-left: 16rpx;
  font-size: 20rpx;
  background-color: #FFD01C;
  border-radius: 24rpx 12rpx 2rpx 24rpx;
}

.addr-store:after {
  content: '';
  width: 16rpx;
  height: 16rpx;
  margin-left: 8rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/icon-switch.png") center;
  background-size: cover;
}

.addr-bottom {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 22rpx;
  color: #888;
  white-space: nowrap;
  overflow: hidden
}

.addr-tag {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 32rpx;
  padding: 0 12rpx;
  margin-right: 4rpx;
  font-size: 20rpx;
  color: #757575;
  border-radius: 24rpx 24rpx 2rpx 24rpx;
  background-color: #F5F5F5;
}

.addr-info {
  overflow: hidden;
  text-overflow: ellipsis
}

.addr-count {
  color: #241DC2;
  padding-right: 4rpx;
}

.mode-switch {
  position: relative;
  display: flex;
  border: 1rpx solid #ececec;
  border-radius: 40rpx;
  padding: 8rpx;
  overflow: hidden;
}

.mode-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 94rpx;
  height: 48rpx;
  z-index: 2;
  color: #666;
  font-size: 26rpx;
  transition: color 0.25s cubic-bezier(.16, 1, .3, 1), font-weight 0.25s cubic-bezier(.16, 1, .3, 1)
}

.mode-item:active {
  opacity: 0.7
}

.mode-item.active {
  color: #111;
  font-weight: 600
}

.mode-slider {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  width: 94rpx;
  height: 48rpx;
  background-color: #FFD01C;
  border-radius: 32rpx;
  transition: transform 0.32s cubic-bezier(.34, 1.28, .64, 1);
  z-index: 1;
  will-change: transform
}

.mode-slider-right {
  transform: translateX(94rpx);
}

.top-cats {
  display: flex;
  align-items: center;
  height: 128rpx
}

.top-cats-scroll {
  flex: 1;
  white-space: nowrap;
  min-width: 0;
}

.top-cat {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 100rpx;
  margin: 8rpx 22rpx;
  transition: all 0.3s ease
}

.top-cat-name {
  font-size: 22rpx;
  color: #666;
  margin-top: 8rpx;
  transition: color .3s, font-weight .3s;
}

.cat-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 22rpx;
  gap: 14rpx;
  padding: 8rpx 0;
}

.top-cat-img {
  position: relative;
  width: 80rpx;
  height: 72rpx;
  border-radius: 12rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/liquor-bgimg.png") center;
  background-size: 100% 100%;
}

.top-cat.active .top-cat-img {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/liquor-bgimg-active.png");
}

.top-cat.active .top-cat-name {
  color: #fff;
  background-color: #241DC2;
  padding: 3rpx 18rpx;
  border-radius: 24rpx 24rpx 2rpx 24rpx;
}

.expand-btn {
  width: 64rpx;
  height: 128rpx;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  margin-left: 8rpx;
  flex-shrink: 0;
  box-shadow: -8rpx 0 8rpx 0 rgba(0, 0, 0, 0.08);
}

.section-body {
  display: flex;
  flex-direction: row;
  flex: 1;
  min-height: 0;
}

.side-cats {
  width: 150rpx;
  flex-shrink: 0
}

.side-cat {
  height: 100rpx;
  line-height: 100rpx;
  font-size: 22rpx;
  color: #666;
  text-align: center;
  position: relative;
  transition: all .2s
}

.side-cat.active {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/sidebar-active.png");
  background-size: 146rpx 120rpx;
  background-position: left center;
  background-repeat: no-repeat;
  color: #241DC2;
  font-weight: 600;
}

.side-cats-bottom {
  height: 180rpx;
}

.product-list {
  flex: 1;
  min-width: 0;
  width: 0;
}

.product-list-bottom {
  height: 180rpx;
}

.product-group {
  width: 100%;
  box-sizing: border-box;
}

.group-title {
  position: sticky;
  top: -1rpx;
  z-index: 2;
  font-size: 26rpx;
  font-weight: 600;
  color: #222;
  background: #fefefe;
  padding: 10rpx 24rpx;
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
  background: #eee
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden
}

.product-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis
}

.product-desc {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx
}

.product-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between
}

.product-price {
  font-size: 32rpx;
  color: #e4393c;
  font-weight: 600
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
  font-weight: 300
}

.cat-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  z-index: 99
}

.cat-panel {
  position: fixed;
  left: 0;
  right: 0;
  width: 100%;
  background: #fff;
  padding: 24rpx 24rpx 12rpx;
  box-sizing: border-box;
  z-index: 100;
  border-radius: 0 0 16rpx 16rpx;
  box-shadow: 0 8rpx 16rpx rgba(0, 0, 0, .08)
}

.cat-panel-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #222;
  margin-bottom: 12rpx
}

.cat-grid {
  display: flex;
  flex-wrap: wrap;
  row-gap: 16rpx;
  column-gap: 10rpx
}

.cat-grid-item {
  width: calc((100% - 40rpx) / 5);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx
}

.cat-grid-img {
  width: 80rpx;
  height: 72rpx;
  border-radius: 12rpx;
  background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/liquor-bgimg.png") center;
  background-size: 100% 100%;
  flex-shrink: 0
}

.cat-grid-item.active .cat-grid-img {
  background-image: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/liquor-bgimg-active.png")
}

.cat-grid-name {
  font-size: 22rpx;
  color: #666
}

.cat-grid-item.active .cat-grid-name {
  color: #241DC2;
  font-weight: 600
}
</style>
