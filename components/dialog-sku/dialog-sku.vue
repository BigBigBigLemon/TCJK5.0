<template>
  <half-sheet v-model:show="sheetVisible" :show-close="false" mask-closable :z-index="300">
    <view class="sku-root">
      <!-- 商品头部 -->
      <view class="sku-head">
        <image class="sku-head-img" :src="imgPrefix + (detail.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
        <view class="sku-head-info">
          <text class="sku-head-name">{{ detail.name }}</text>
          <view class="sku-head-price">
            <text class="price-main">￥{{ formatMoney(detail.normalFinalTPrice || 0) }}</text>
            <text v-if="detail.showMarketPrice" class="price-line">￥{{ formatMoney(detail.normalFinalPrice || 0)
            }}</text>
            <text v-if="detail.showSvipFinalTPrice" class="price-chip">VIP</text>
          </view>
        </view>
        <view class="sku-close" @click="emit('update:show', false)">
          <uni-icons type="closeempty" :color="'#333'" size="20" />
        </view>
      </view>

      <!-- 中间滚动区 -->
      <scroll-view scroll-y class="sku-scroll">
        <!-- 规格 section -->
        <view class="sku-section" v-if="(skuClassify && skuClassify.length) || mainSpecs.length">
          <view class="sku-section-title">规格</view>

          <!-- 品类 tab -->
          <scroll-view v-if="skuClassify && skuClassify.length" scroll-x class="sku-classify" scroll-with-animation
            :scroll-into-view="'cid-' + currentClassify" :show-scrollbar="false">
            <view v-for="c in skuClassify" :key="c.id || c.classifyId || c.name"
              :id="'cid-' + (c.id || c.classifyId || c.name)" class="sku-classify-item"
              :class="{ active: currentClassify === (c.id || c.classifyId || c.name) }" @click="onClassifyTap(c)">
              {{ c.name || c.firstTitle }}
            </view>
          </scroll-view>

          <!-- 主规格按钮组 -->
          <view v-if="mainSpecs.length" class="sku-specs">
            <view v-for="sp in mainSpecs" :key="sp.label" class="sku-spec-item"
              :class="{ active: selectedSpec === sp.label }" @click="selectedSpec = sp.label">
              {{ sp.label }} ¥{{ formatMoney(sp.price) }}
            </view>
          </view>
        </view>

        <!-- 温度 section -->
        <view class="sku-section" v-if="detail.showIce">
          <view class="sku-section-title flex-between">
            <text>温度</text>
            <view class="sku-ice-summary flex-center">
              共{{ quantity }}罐 |
              <view class="sku-ice-tab">
                <image class="ice-tab-icon" src="/static/images/icons/icon-iced.png" mode="aspectFit" />
                冰镇{{ iceQuantity }}
              </view>
              <view class="sku-ice-tab">
                <image class="ice-tab-icon" src="/static/images/icons/icon-room-temperature.png" mode="aspectFit" />
                常温{{ quantity - iceQuantity }}
              </view>
            </view>
          </view>

          <view class="sku-ice-presets">
            <view class="sku-ice-preset" :class="{ active: iceMode === 'all' }" @click="setIceMode('all')">冰镇</view>
            <view class="sku-ice-preset" :class="{ active: iceMode === 'none' }" @click="setIceMode('none')">常温</view>
            <view class="sku-ice-preset" :class="{ active: iceMode === 'half' }" @click="setIceMode('half')">一半冰镇、一半常温
            </view>
          </view>

          <view class="sku-ice-slider">
            <text class="slider-label">自定义</text>
            <text class="slider-temp" :class="{ active: iceQuantity < quantity }"
              @click="iceQuantity = Math.max(0, iceQuantity - 1)">常温</text>
            <slider class="sku-slider" :value="iceQuantity" :max="quantity" :step="1" :activeColor="'#241DC2'"
              :backgroundColor="'#eee'" :block-color="'#241DC2'" :block-size="16" :show-value="false"
              @change="iceQuantity = $event.detail.value" />
            <text class="slider-temp" :class="{ active: iceQuantity > 0 }"
              @click="iceQuantity = Math.min(quantity, iceQuantity + 1)">冰镇</text>
          </view>
        </view>

        <!-- 数量 section -->
        <view class="sku-section">
          <view class="sku-quantity-row">
            <text class="sku-section-title">数量</text>
            <text class="sku-stock">{{ inventoryText }}</text>
            <view class="sku-stepper">
              <view class="stepper-btn" :class="{ disabled: quantity <= 1 }" @click="quantity > 1 && quantity--">
                <text class="stepper-sign">−</text>
              </view>
              <text class="stepper-num">{{ quantity }}</text>
              <view class="stepper-btn" :class="{ disabled: quantity >= maxQuantity }"
                @click="quantity < maxQuantity && quantity++">
                <text class="stepper-sign">+</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- 底部按钮 -->
      <view class="sku-bottom">
        <button class="sku-add-cart" @click="onAddToCart">加入购物车</button>
      </view>
    </view>
  </half-sheet>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { formatMoney, toast } from '@/utils'
import { useCartStore } from '@/store/cart'

const cartStore = useCartStore()
const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
  show: { type: Boolean, default: false },
  skuDetail: { type: Object, default: () => ({}) },
  skuClassify: { type: Array, default: () => [] },
  commonParams: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:show', 'close', 'addSuccess'])

const sheetVisible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})

const detail = ref({})
const currentClassify = ref('')
const selectedSpec = ref('')
const quantity = ref(1)
const maxQuantity = ref(99)
const iceMode = ref('all')       // all / none / half / custom
const iceQuantity = ref(0)       // 当前冰镇罐数 (custom 模式)

/** 主规格按钮组: detail 里没有 classifys 时, 只有"单瓶"一个规格 */
const mainSpecs = computed(() => {
  if (detail.value?.classifys?.length) return []  // 多品类场景, 规格由 classify 的 Items 提供
  const d = detail.value
  const specs = []
  const unit = d.unitName || '瓶'
  // 单瓶
  specs.push({ label: `1${unit}`, price: d.normalFinalTPrice || d.actualPrice || 0 })
  // 整箱 (如果有 packageNumber)
  if (d.packageNumber && d.singlePrice) {
    specs.push({ label: `1${unit}×${d.packageNumber}`, price: d.singlePrice })
  }
  return specs
})

/** 库存描述文字 — 按旧项目分级提示 */
const inventoryText = computed(() => {
  const d = detail.value
  if (!d || Object.keys(d).length === 0) return ''
  const q = quantity.value
  const s = d.quantity || 0               // 门店库存
  const sh = d.shareStockQuantity || 0    // 共享库存
  const w = d.wineCellarQuantity || 0     // 大仓库存
  const unit = d.unitName || '件'
  const total = s + sh + w

  if (q <= s) return `剩余${s - q}${unit}`
  if (q <= s + sh) return `需从门店调货，约3小时到达`
  if (q <= total) return `需从仓库调货，约${d.wineCellardays || 7}日后到达`
  return `大仓调货（不可添加商品)`
})


const onClassifyTap = (c) => {
  currentClassify.value = c.id || c.classifyId || c.name
}

const setIceMode = (mode) => {
  iceMode.value = mode
  if (mode === 'all') iceQuantity.value = quantity.value
  else if (mode === 'none') iceQuantity.value = 0
  else if (mode === 'half') iceQuantity.value = Math.ceil(quantity.value / 2)
}

watch(quantity, (v) => {
  if (detail.value?.showIce) {
    // 数量变化时同步冰罐数
    if (iceMode.value === 'all') iceQuantity.value = v
    else if (iceMode.value === 'half') iceQuantity.value = Math.ceil(v / 2)
    else if (iceQuantity.value > v) iceQuantity.value = v
  }
})

/** 根据 skuDetail 重置所有规格状态 —— 每次打开 / item 变化都调 */
const resetFromDetail = (val) => {
  if (!val || !Object.keys(val).length) return
  detail.value = val
  quantity.value = 1
  const stockTotal = (val.quantity || 0) + (val.shareStockQuantity || 0) + (val.wineCellarQuantity || 0)
  const buyCap = val.buyLimit || val.maxBuy || 999
  maxQuantity.value = Math.min(buyCap, stockTotal || 999)
  if (props.skuClassify?.length) {
    currentClassify.value = props.skuClassify[0].id || props.skuClassify[0].classifyId || props.skuClassify[0].name
  }
  selectedSpec.value = mainSpecs.value[0]?.label || ''
  if (val.showIce) {
    iceMode.value = 'all'
    iceQuantity.value = 1
  }
}

// item 变化 → 重置
watch(() => props.skuDetail, resetFromDetail, { immediate: true })

// 每次打开 → 重置 (同一个商品连续点两次也能重置)
watch(() => props.show, (val) => {
  if (val) resetFromDetail(props.skuDetail)
})

/** 组装 cart/addShopCartItem 入参 */
const buildCartPayload = () => ({
  depotProduct: false,//固定传false
  cartModel: 'MALL',//固定传MALL。购物车类别,MALL 商城(常用),PRE_SELL:预售
  channel: 'WXA',//APP 或 WXA
  productCode: detail.value.productCode,//商品code
  quantity: quantity.value,//购买数量
  scale: 'SINGLE',//商品规格枚举SINGLE（单瓶）PACKAGE（整箱），目前都按单瓶走，如果用户选择了整箱（如：1瓶*24），也是按照传SINGLE给接口，数量quantity传24
  iceQuantity: detail.value.showIce ? iceQuantity.value : 0,//冰镇数量
  fastMode: true//固定传true
})

const onAddToCart = async () => {
  try {
    await cartStore.addItem(buildCartPayload())
    toast('已加入购物车')
    emit('addSuccess')
    emit('update:show', false)
  } catch (_) { /* request 拦截器已弹 Toast */ }
}
</script>

<style scoped>
.sku-root {
  display: flex;
  flex-direction: column;
  max-height: 85vh;
}

/* ====== 商品头部 ====== */
.sku-head {
  display: flex;
  align-items: flex-start;
  padding: 40rpx 40rpx 32rpx;
}

.sku-head-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 16rpx;
  background: #f5f5f5;
  flex-shrink: 0;
}

.sku-head-info {
  flex: 1;
  min-width: 0;
  margin-left: 24rpx;
  padding-right: 64rpx;
}

.sku-head-name {
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.4;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sku-head-price {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  margin-top: 16rpx;
}

.price-main {
  font-size: 44rpx;
  font-weight: 700;
  color: #241DC2;
}

.price-line {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
}

.price-chip {
  font-size: 20rpx;
  color: #fff;
  background: #FFD01C;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
}

.sku-close {
  position: absolute;
  top: 40rpx;
  right: 40rpx;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ====== 中间滚动 ====== */
.sku-scroll {
  flex: 1;
  max-height: 800rpx;
  padding: 0 40rpx;
  box-sizing: border-box;
}

.sku-section+.sku-section {
  margin-top: 36rpx;
}

.sku-section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #111;
  margin-bottom: 20rpx;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 品类 tab (统一按钮视觉: 浅灰底 / 选中白底蓝边蓝字) */
.sku-classify {
  white-space: nowrap;
  margin-bottom: 16rpx;
}

.sku-classify-item {
  display: inline-block;
  padding: 16rpx 28rpx;
  margin-right: 12rpx;
  font-size: 26rpx;
  color: #333;
  background: #f5f5f5;
  border: 2rpx solid transparent;
  border-radius: 8rpx;
}

.sku-classify-item.active {
  color: #241DC2;
  border-color: #241DC2;
}

/* 主规格按钮组 — 固定两列网格, 单个按钮也占一列 (一半宽度), gap 16rpx 保持不变 */
.sku-specs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.sku-spec-item {
  text-align: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  color: #333;
  background: #f5f5f5;
  border: 2rpx solid transparent;
  border-radius: 8rpx;
}

.sku-spec-item.active {
  color: #241DC2;
  border-color: #241DC2;
}

/* ====== 温度 ====== */
.sku-ice-summary {
  font-size: 24rpx;
  color: #666;
}

.sku-ice-tab {
  display: inline-flex;
  align-items: center;
  text-align: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  color: #333;
}

.ice-tab-icon {
  width: 28rpx;
  height: 28rpx;
  margin: 0 6rpx;
}

.sku-ice-tab.active {
  color: #241DC2;
}

.sku-ice-presets {
  display: flex;
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.sku-ice-preset {
  text-align: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  color: #333;
  background: #f5f5f5;
  border: 2rpx solid transparent;
  border-radius: 8rpx;
}

/* 宽度比 冰镇:一半冰镇:常温 = 1:2:1 */
.sku-ice-preset:first-child {
  flex: 1;
}

.sku-ice-preset:nth-child(2) {
  flex: 1;
}

.sku-ice-preset:last-child {
  flex: 2;
}

.sku-ice-preset.active {
  color: #241DC2;
  border-color: #241DC2;
}

.sku-ice-slider {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  padding: 4rpx 24rpx;
  gap: 24rpx;
}

.slider-label {
  font-size: 24rpx;
  color: #666;
  flex-shrink: 0;
}

.sku-slider {
  flex: 1;
  /* uni slider 默认 width:100%, 在 flex 子项里需要 min-width:0 让 flex 生效 */
  min-width: 0;
}

.slider-temp {
  font-size: 22rpx;
  color: #999;
  flex-shrink: 0;
}

.slider-temp.active {
  color: #241DC2;
  font-weight: 500;
}

/* ====== 数量 (同行布局) ====== */
.sku-quantity-row {
  display: flex;
  align-items: center;
}

.sku-quantity-row .sku-section-title {
  margin-bottom: 0;
}

.sku-stock {
  font-size: 24rpx;
  color: #999;
  flex: 1;
  margin-right: 16rpx;
  text-align: right;
}

.sku-stepper {
  display: flex;
  align-items: center;
  border: 4rpx solid #111;
  border-radius: 42rpx;
}

.stepper-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stepper-btn.disabled {
  opacity: 0.3;
}

.stepper-sign {
  font-weight: 900;
  font-size: 42rpx;
  color: #111;
  line-height: 1;
}

.stepper-num {
  width: 84rpx;
  height: 64rpx;
  line-height: 64rpx;
  text-align: center;
  font-size: 30rpx;
  font-weight: 600;
  background: #fff;
}

/* ====== 底部按钮 ====== */
.sku-bottom {
  padding: 24rpx 40rpx 40rpx;
}

.sku-add-cart {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #111;
  background: #FFD01C;
  border: none;
  border-radius: 44rpx;
}

.sku-add-cart::after {
  border: none;
}
</style>
