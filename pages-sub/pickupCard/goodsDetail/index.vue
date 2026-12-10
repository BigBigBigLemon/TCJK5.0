<template>
  <view class="flex-root">
    <custom-navbar :title="productDetail.name || '商品详情'" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 主图 Swiper -->
      <view class="swiper-wrap">
        <swiper class="goods-swiper" @change="onSwiperChange">
          <swiper-item v-for="(item, idx) in currentImages" :key="idx">
            <image class="swiper-img" :src="imgPrefix + item" mode="aspectFill" />
          </swiper-item>
        </swiper>
        <!-- 主图/参数图切换 tab -->
        <view class="swiper-tabs" v-if="hasParameterImages">
          <text :class="{ active: imgTab === 0 }" @click="imgTab = 0">主图</text>
          <text :class="{ active: imgTab === 1 }" @click="imgTab = 1">参数</text>
        </view>
      </view>

      <!-- 商品信息 -->
      <view class="info-box" v-if="productDetail.productCode">
        <!-- 价格区域 -->
        <view class="price-row">
          <text class="price-main">¥{{ formatMoney(productDetail.normalFinalTPrice) }}</text>
          <text class="unit">/ {{ productDetail.unitName }}</text>
          <text class="price-origin" v-if="productDetail.showMarketPrice">
            划线 ¥{{ formatMoney(productDetail.normalFinalPrice) }}
          </text>
        </view>
        <!-- 多档会员价 -->
        <view class="discount-row">
          <text v-if="productDetail.showPlusFinalTPrice || !userStore.isLogin" class="price-plus">
            Plus ¥{{ formatMoney(productDetail.plusFinalTPrice) }}
          </text>
          <text v-if="productDetail.showVipFinalTPrice" class="price-vip">
            VIP ¥{{ formatMoney(productDetail.vipFinalTPrice) }}
          </text>
          <text v-if="productDetail.showSvipFinalTPrice" class="price-svip">
            SVIP ¥{{ formatMoney(productDetail.svipFinalTPrice) }}
          </text>
        </view>

        <text class="goods-name">{{ productDetail.name }}</text>
        <text class="goods-subtitle" v-if="productDetail.subTitle">
          <text class="ice-tag" v-if="productDetail.showIce">冰镇</text>
          {{ productDetail.subTitle }}
        </text>

        <!-- 会员开通/返现引导 (TODO: 简化版, 后续根据后端 discountTitleJson 细化) -->
        <view class="member-guide" v-if="!isVipPlusAndAbove" @click="jumpToVipCenter">
          <text class="guide-text">
            升级会员享更多优惠 <text class="guide-price">¥{{ formatMoney(productDetail.plusFinalTPrice) }}</text> 起
          </text>
          <text class="guide-action">立即开通</text>
        </view>

        <!-- 促销活动 -->
        <view class="promotion-list" v-if="productDetail.promotionBasicInfoVos?.length">
          <view class="promotion-item" v-for="(p, idx) in productDetail.promotionBasicInfoVos" :key="idx"
            @click="showPromotion = true">
            <text class="promo-tag">{{ p.tag }}</text>
            <text class="promo-name">{{ p.name }}</text>
          </view>
        </view>
      </view>

      <!-- 空态 -->
      <view v-else-if="!loading" class="empty-center">
        <empty-data first-line="商品不存在或已下架" />
      </view>
    </scroll-view>

    <!-- 底部操作栏 (TODO: 等 DialogSku + cart store 购物车逻辑补全后接入) -->
    <view class="bottom-bar">
      <view class="bar-btn bar-cart" @click="onAddCart">加入提货卡</view>
      <view class="bar-btn bar-pay" @click="onBuyNow">立即提货</view>
    </view>

    <!-- 促销详情弹窗 (TODO: 简化展示, 后续按 DialogCuXiao 补详情) -->
    <dialog-public :show="showPromotion" title="活动详情" @close="showPromotion = false">
      <view class="promotion-detail" v-if="currentPromotion">
        <text class="promotion-title">{{ currentPromotion.name }}</text>
        <text class="promotion-desc">{{ currentPromotion.desc || '活动详情请咨询门店' }}</text>
      </view>
      <template #footer>
        <view class="promotion-ok" @click="showPromotion = false">知道了</view>
      </template>
    </dialog-public>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getProductDetail } from '@/api/pickup'
import { formatMoney, formatProductPrice } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

const productDetail = ref({})
const loading = ref(true)
const imgTab = ref(0) // 0=主图, 1=参数图
const showPromotion = ref(false)

const productCode = ref('')
const cardType = ref('LUXURY_GOODS_CARD')

// ===== Swiper 图 =====
const hasParameterImages = computed(() => !!productDetail.value.parameterImages?.length)
const currentImages = computed(() => {
  if (imgTab.value === 1) return productDetail.value.parameterImages || []
  // 主图 = 主图数组 (旧代码里 productDetail.images)
  return productDetail.value.images || [productDetail.value.mainImage].filter(Boolean)
})

const onSwiperChange = () => {}

// ===== 会员引导判断 =====
const vipType = computed(() => userStore.userInfo?.type)
const isVipPlusAndAbove = computed(() => ['PAID_MEMBER', 'VIP_MEMBER', 'FRANCHISEE_MEMBER', 'SVIP_MEMBER'].includes(vipType.value))

// ===== 加载详情 =====
const loadDetail = async () => {
  loading.value = true
  try {
    const data = await getProductDetail({ productCode: productCode.value })
    if (data) {
      const vip = userStore.userInfo?.type
      formatProductPrice(data, vip, userStore.userInfo || {})
      productDetail.value = data
    }
  } catch (err) {
    console.error('[pickupCard/goodsDetail]', err)
  } finally {
    loading.value = false
  }
}

// ===== 底部按钮 (TODO) =====
const onAddCart = () => console.warn('[pickupCard] TODO: addCart — 等 DialogSku 补全')
const onBuyNow = () => console.warn('[pickupCard] TODO: buyNow — 等 DialogSku 补全后跳 confirmOrder')

const jumpToVipCenter = () => {
  uni.navigateTo({ url: '/pages/vip/index' })
}

// ===== 生命周期 =====
onLoad((options) => {
  productCode.value = options.productCode || ''
  cardType.value = options.cardType || 'LUXURY_GOODS_CARD'
  if (productCode.value) loadDetail()
})
</script>

<style scoped>
/* ===== Swiper ===== */
.swiper-wrap {
  position: relative;
}

.goods-swiper {
  width: 100%;
  height: 600rpx;
}

.swiper-img {
  width: 100%;
  height: 100%;
}

.swiper-tabs {
  position: absolute;
  bottom: 20rpx;
  right: 20rpx;
  display: flex;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 24rpx;
  padding: 4rpx;
  gap: 8rpx;
}

.swiper-tabs text {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.8);
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.swiper-tabs text.active {
  background: #fff;
  color: #333;
}

/* ===== 信息区 ===== */
.info-box {
  padding: 24rpx;
  background: #fff;
  margin-top: 16rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.price-main {
  font-size: 40rpx;
  font-weight: 700;
  color: #ff581b;
}

.unit {
  font-size: 26rpx;
  color: #666;
}

.price-origin {
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: auto;
}

.discount-row {
  display: flex;
  gap: 16rpx;
  margin-top: 12rpx;
}

.discount-row text {
  font-size: 24rpx;
  font-weight: 500;
}

.price-plus { color: #241DC2; }
.price-vip { color: #ffd01c; }
.price-svip { color: #ff581b; }

.goods-name {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #111;
  margin-top: 20rpx;
}

.goods-subtitle {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}

.ice-tag {
  font-size: 20rpx;
  color: #00aaff;
  background: #e8f7ff;
  padding: 2rpx 8rpx;
  border-radius: 4rpx;
  margin-right: 8rpx;
}

/* ===== 会员引导 ===== */
.member-guide {
  display: flex;
  align-items: center;
  background: linear-gradient(90deg, #fff8e6, #fff);
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  margin-top: 20rpx;
}

.guide-text {
  flex: 1;
  font-size: 26rpx;
  color: #ff9500;
}

.guide-price {
  font-weight: 700;
}

.guide-action {
  font-size: 24rpx;
  color: #fff;
  background: #ff9500;
  padding: 6rpx 20rpx;
  border-radius: 24rpx;
}

/* ===== 促销 ===== */
.promotion-list {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.promotion-item {
  display: flex;
  align-items: center;
  padding: 12rpx 0;
}

.promo-tag {
  font-size: 22rpx;
  color: #ff581b;
  background: #fff0eb;
  padding: 2rpx 10rpx;
  border-radius: 4rpx;
  flex-shrink: 0;
  margin-right: 12rpx;
}

.promo-name {
  font-size: 24rpx;
  color: #666;
  flex: 1;
}

/* ===== 底部操作栏 ===== */
.bottom-bar {
  display: flex;
  padding: 16rpx 24rpx;
  padding-bottom: calc(env(safe-area-inset-bottom) + 16rpx);
  background: #fff;
  gap: 20rpx;
  border-top: 1rpx solid #eee;
}

.bar-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 500;
}

.bar-cart {
  background: #fff;
  color: #241DC2;
  border: 1rpx solid #241DC2;
}

.bar-pay {
  background: #241DC2;
  color: #fff;
}
</style>
