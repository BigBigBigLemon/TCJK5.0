<template>
  <!-- Detail: 普通商品详情页 -->
  <view class="flex-root">
    <custom-navbar title="" :bgColor="`transparent`" :needPlaceholder="false" />

    <scroll-view scroll-y type="list" class="page-scroll">
      <!-- ====== 商品主图 ====== -->
      <view class="detail-section">
        <swiper class="detail-swiper" :current="imgCurrent" :indicator-dots="(images.length + videoCount) > 1"
          :autoplay="false" indicator-color="rgba(255,255,255,0.4)" indicator-active-color="#fff"
          @change="onSwiperChange">
          <swiper-item class="detail-video-item" v-if="productVideo">
            <video id="detailVideo" class="swiper-video" :src="imgPrefix + productVideo" controls show-center-play-btn
              show-play-btn />
          </swiper-item>
          <swiper-item class="swiper-img-item" v-for="(img, i) in images" :key="'main-' + i">
            <image class="swiper-img" lazy-load :src="imgPrefix + img" mode="widthFix" />
          </swiper-item>
          <swiper-item class="swiper-img-item" v-for="(img, i) in parameterImages" :key="'param-' + i">
            <image class="swiper-img" lazy-load :src="imgPrefix + img" mode="widthFix" />
          </swiper-item>
        </swiper>

        <!-- 主图/参数图 切换 tab (带滑块过渡动画) -->
        <view v-if="parameterImages.length" class="img-tabs" :class="{ 'is-param': imgTab === 'param' }">
          <!-- 滑块: 背景蓝色胶囊, 跟着 imgTab 左右滑动 -->
          <view class="img-slider"></view>
          <text class="img-tab" :class="{ active: imgTab === 'main' }" @click="imgTab = 'main'">主图</text>
          <text class="img-tab" :class="{ active: imgTab === 'param' }" @click="imgTab = 'param'">参数</text>
        </view>
      </view>

      <!-- ====== 价格区 ====== -->
      <view class="detail-section detail-section--price">
        <view class="price-row">
          <view class="price-box">
            <text class="price-num num-font">￥{{ formatMoney(productDetail.normalFinalTPrice) }}</text>
            <text class="price-unit">/ {{ productDetail.unitName }}</text>
          </view>
          <text v-if="productDetail.showMarketPrice" class="price-original">￥{{
            formatMoney(productDetail.normalFinalPrice) }}</text>
        </view>

        <!-- 会员专属价 (按当前用户会员等级展示) -->
        <view class="member-price-block" v-if="productHasMemberPrice">
          <view v-if="showPlusPrice" class="member-price-item">
            <text class="member-price-tag">PLUS会员价</text>
            <text class="member-price-num">￥{{ formatMoney(productDetail.plusFinalTPrice) }}</text>
          </view>
          <view v-if="showVipPrice" class="member-price-item">
            <text class="member-price-tag">VIP会员价</text>
            <text class="member-price-num">￥{{ formatMoney(productDetail.vipFinalTPrice) }}</text>
          </view>
          <view v-if="showSvipPrice" class="member-price-item">
            <text class="member-price-tag">SVIP会员价</text>
            <text class="member-price-num">￥{{ formatMoney(productDetail.svipFinalPrice) }}</text>
          </view>
        </view>

        <!-- 返现提示 -->
        <view v-if="cashbackTitleNode?.length" class="cashback-row">
          <text class="cashback-text">
            {{ cashbackTitleNode[0] }}
            <text class="cashback-highlight num-font">{{ cashbackTitleNode[1] }}</text>
            {{ cashbackTitleNode[2] }}
          </text>
        </view>

        <!-- 商品名称 + 副标题 -->
        <text class="product-name">{{ productDetail.name }}</text>
        <view class="product-subtitle" v-if="productDetail.subTitle || productDetail.showIce">
          <text v-if="productDetail.showIce" class="ice-tag">冰镇</text>
          <text v-if="productDetail.subTitle" class="subtitle-text">{{ productDetail.subTitle }}</text>
        </view>
      </view>

      <!-- ====== 促销标签 ====== -->
      <view v-if="promotionList.length || couponRespVos.length" class="detail-section detail-section--promotion">
        <view v-for="(item, i) in promotionList.slice(0, 2)" :key="'pro-' + i" class="promotion-item">
          <text class="promotion-label">{{ item.tag }}</text>
          <text class="promotion-text">{{ item.name }}</text>
        </view>
        <view v-for="(item, i) in couponRespVos.slice(0, 1)" :key="'coupon-' + i" class="promotion-item">
          <text class="promotion-label promotion-label--coupon">优惠券</text>
          <text class="promotion-text">{{ item.couponName }}</text>
        </view>
      </view>

      <!-- ====== 配送 / 服务 ====== -->
      <view class="detail-section detail-section--delivery">
        <view class="delivery-row">
          <text class="delivery-label">配送</text>
          <text class="delivery-text">{{ addressInfo.addressName || '请选择配送地址' }}</text>
          <text v-if="productDetail.deliveryTimeTip" class="delivery-time">{{ productDetail.deliveryTimeTip }}</text>
        </view>
        <view class="delivery-row">
          <text class="delivery-label">服务</text>
          <text class="delivery-text">{{ productDetail.deliveryServiceText || '到店自提 / 外送' }}</text>
        </view>
      </view>

      <!-- ====== 产品参数 ====== -->
      <view v-if="productDetail.extendProducts?.length" class="detail-section detail-section--params">
        <view class="section-head">
          <text class="section-title">产品参数</text>
        </view>
        <view class="params-list">
          <view v-for="(item, i) in productDetail.extendProducts.slice(0, 3)" :key="'param-item-' + i"
            class="params-item">
            <image class="params-img" lazy-load :src="imgPrefix + item.picUrlName" mode="aspectFill" />
            <view class="params-info">
              <text class="params-label">{{ item.label }}</text>
              <text class="params-value">{{ item.value }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- ====== 赏酒攻略 / 食物搭配 / 醒酒时间 / 推荐场景 / 品酒师笔记 ====== -->
      <view v-if="productDetail.wineAppreciationGuideImages?.length" class="detail-section">
        <swiper class="guide-swiper">
          <swiper-item v-for="(img, i) in productDetail.wineAppreciationGuideImages" :key="'guide-' + i">
            <image class="guide-img" lazy-load :src="imgPrefix + img" mode="widthFix" />
          </swiper-item>
        </swiper>
      </view>

      <!-- 食物搭配 -->
      <view v-if="productDetail.foodPairing?.length" class="detail-section detail-section--pairing">
        <view class="section-head">
          <text class="section-title">食物搭配</text>
        </view>
        <view class="pairing-list">
          <view v-for="(item, i) in displayFoodPairing" :key="'pair-' + i" class="pairing-item">
            <image class="pairing-img" lazy-load :src="imgPrefix + item.logo" mode="aspectFill" />
            <text class="pairing-name">{{ item.name }}</text>
          </view>
          <view v-if="productDetail.foodPairing.length > 3 && !foodPairingMore" class="pairing-item pairing-more"
            @click="foodPairingMore = true">
            <text class="pairing-more-text">更多</text>
          </view>
        </view>
      </view>

      <!-- 建议醒酒时间 -->
      <view v-if="productDetail.soberingTime" class="detail-section detail-section--sobering">
        <view class="section-head">
          <text class="section-title">建议醒酒时间</text>
        </view>
        <view class="sobering-bar">
          <view class="sobering-fill" :style="{ width: soberingWidth }" />
        </view>
        <view class="sobering-times">
          <text v-for="item in soberingTimes" :key="item.name" class="sobering-time">{{ item.name }}</text>
        </view>
      </view>

      <!-- 推荐场景 -->
      <view v-if="productDetail.sceneRecommendation?.length" class="detail-section detail-section--scene">
        <view class="section-head">
          <text class="section-title">推荐场景</text>
        </view>
        <view class="scene-list">
          <view v-for="(item, i) in productDetail.sceneRecommendation" :key="'scene-' + i" class="scene-item">
            <image class="scene-img" lazy-load :src="imgPrefix + item.logo" mode="aspectFill" />
            <text class="scene-name">{{ item.name }}</text>
          </view>
        </view>
      </view>

      <!-- 品酒师笔记 -->
      <view v-if="productDetail.suggestion" class="detail-section detail-section--note">
        <view class="section-head">
          <text class="section-title">品酒师笔记</text>
        </view>
        <view class="note-content">{{ productDetail.suggestion }}</view>
      </view>

      <!-- ====== 用户评价入口 ====== -->
      <view v-if="evaluateTotalCount > 0" class="detail-section detail-section--evaluate">
        <text class="section-title">用户评价({{ evaluateTotalCount }})</text>
        <text class="evaluate-tip">全部评价</text>
      </view>

      <!-- ====== 商品详情长图 ====== -->
      <view v-if="productDetail.introImages?.length" class="detail-intro">
        <image v-for="(img, i) in productDetail.introImages" :key="'intro-' + i" class="intro-img" lazy-load
          :src="imgPrefix + img" mode="widthFix" />
      </view>

      <!-- ====== 推荐商品 (相似 + 猜你喜欢) ====== -->
      <view v-if="recommendList.length" class="detail-section">
        <view class="section-head">
          <text class="section-title">相似推荐</text>
        </view>
        <scroll-view scroll-x class="recommend-scroll" :show-scrollbar="false">
          <view class="recommend-list">
            <view v-for="item in recommendList" :key="'rec-' + item.productCode" class="recommend-item"
              @click="toDetail(item.productCode)">
              <image class="recommend-img" lazy-load :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')"
                mode="aspectFill" />
              <text class="recommend-name">{{ item.name }}</text>
              <text class="recommend-price num-font">￥{{ formatMoney(item.normalFinalTPrice) }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- 底部占位 (给固定加购栏留空间) -->
      <view class="bottom-placeholder" />
    </scroll-view>

    <!-- ====== 固定加购栏 ====== -->
    <view class="bottom-bar" :style="{ paddingBottom: bottomBarPadding }">
      <view v-if="!canBuy" class="sold-out-tip">
        该商品已{{ productDetail.saleStatus !== 'ON_SALE' ? '下架' : '售罄' }}啦！
      </view>
      <view v-else class="bottom-actions">
        <view class="bottom-btn bottom-btn--service" @click="toService">
          <uni-icons type="headphones" size="20" color="#666" />
          <text class="bottom-btn-text">客服</text>
        </view>
        <view class="bottom-btn bottom-btn--cart" @click="toCart">
          <uni-icons type="shop" size="20" color="#666" />
          <text class="bottom-btn-text">购物车</text>
        </view>
        <view class="bottom-btn bottom-btn--add" @click="handleAddToCart">加入购物车</view>
        <view class="bottom-btn bottom-btn--buy" @click="handleBuyNow">立即购买</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { onLoad, onShow, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { formatMoney } from '@/utils'
import { navigate } from '@/utils/navigator'
import { getNavInfo } from '@/utils/nav'
import { getProductDetail, getRecommendProductDetail } from '@/api/product'
import { getCouponsByProduct } from '@/api/coupon'
import { getEvaluationByProduct } from '@/api/order'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()
const addressStore = useAddressStore()
const depotStore = useDepotStore()

// ====== 常量 ======
const SOBERING_TIMES = [
  { name: '5分钟', value: 5, width: '20%' },
  { name: '15分钟', value: 15, width: '40%' },
  { name: '20分钟', value: 20, width: '60%' },
  { name: '30分钟', value: 30, width: '80%' },
  { name: '60分钟+', value: 9999, width: '100%' },
]

// ====== 页面参数 ======
const productCode = ref('')

// ====== 主状态 ======
const productDetail = ref({})
const cashbackTitleNode = ref(null)
const recommendList = ref([])
const couponRespVos = ref([])
const evaluateTotalCount = ref(0)
const imgCurrent = ref(0)
const imgTab = ref('main')   // main / param
const foodPairingMore = ref(false)
const addressInfo = computed(() => addressStore.chosenAddress || {})

/** 底部固定栏 padding-bottom: max(32rpx, 安全区底部), 统一用 px 计算 */
const bottomBarPadding = computed(() => {
  const { safeBottomInset } = getNavInfo()
  console.log(safeBottomInset)
  return Math.max(16, safeBottomInset/2) + 'px'
})

// ====== 主图 / 参数图 / 视频 ======
const images = computed(() => productDetail.value.images || [])
const parameterImages = computed(() => productDetail.value.parameterImages || [])
const productVideo = computed(() => {
  const d = productDetail.value
  return d.commodityValue !== 'HIGH_VALUE' ? d.video : null
})
const videoCount = computed(() => productVideo.value ? 1 : 0)

// ====== 登录状态 ======
const hasLogin = computed(() => userStore.isLogin)

// ====== 会员价展示条件 (按后端字段 show* 标记) ======
const showPlusPrice = computed(() => hasLogin.value && productDetail.value.showPlusFinalTPrice)
const showVipPrice = computed(() => hasLogin.value && productDetail.value.showVipFinalTPrice)
const showSvipPrice = computed(() => hasLogin.value && productDetail.value.showSvipFinalTPrice)
const productHasMemberPrice = computed(() =>
  showPlusPrice.value || showVipPrice.value || showSvipPrice.value
)

// ====== 促销标签列表 ======
const promotionList = computed(() => productDetail.value.promotionBasicInfoVos || [])

// ====== 食物搭配 (根据 more 切换数量) ======
const displayFoodPairing = computed(() =>
  foodPairingMore.value
    ? productDetail.value.foodPairing || []
    : (productDetail.value.foodPairing || []).slice(0, 3)
)

// ====== 醒酒时间进度条 ======
const soberingWidth = computed(() => {
  const val = productDetail.value.soberingTime
  if (!val) return '0%'
  return SOBERING_TIMES.find(t => t.value === val)?.width || '0%'
})
const soberingTimes = SOBERING_TIMES

// ====== 可购买状态 ======
const canBuy = computed(() => {
  const d = productDetail.value
  if (d.saleStatus && d.saleStatus !== 'ON_SALE') return false
  let hasInventory = true
  if (d.shareStatus && (d.quantity + d.wineCellarQuantity + d.shareStockQuantity) === 0) {
    hasInventory = false
  } else if (!d.shareStatus && d.quantity <= 0) {
    hasInventory = false
  }
  return hasInventory
})

// ====== 公共参数 ======
const commonParams = computed(() => ({
  depotCode: depotStore.recommendDepot?.depotCode,
  lat: addressStore.currentAddress?.loginLat || depotStore.recommendDepot?.depotLatitude,
  lon: addressStore.currentAddress?.loginLon || depotStore.recommendDepot?.depotLongitude,
}))

// ====== 主图 swiper 切换 ======
const onSwiperChange = (e) => {
  const idx = e.detail.current
  imgTab.value = (idx - videoCount.value) < images.value.length ? 'main' : 'param'
}

// ====== 图片区域 tab 切换 ======
watch(imgTab, () => {
  if (imgTab.value === 'main') {
    imgCurrent.value = 0
  } else {
    imgCurrent.value = videoCount.value + images.value.length
  }
})

// ====== 导航 ======
const toDetail = (code) => {
  uni.redirectTo({ url: `/pages-sub/product/detail?productCode=${code}` })
}
const toCart = () => {
  navigate('/pages/my/index')  // 新项目购物车在 tabBar
}
const toService = () => {
  const url = encodeURIComponent('https://kf.tcjk.com/index/index/chat?client=wxa')
  uni.navigateTo({ url: `/pages-sub/common/webview?url=${url}` })
}

// ====== 商品详情加载 ======
const loadProductDetail = async () => {
  try {
    const res = await getProductDetail({
      appChannel: 'WXA',
      stockChannel: 'NORMAL',
      productCode: productCode.value,
    }, { commonParams: commonParams.value })
    productDetail.value = res || {}

    // 计算 cashbackTitleNode (后端 discountTitleJson 包含 %s 占位符)
    cashbackTitleNode.value = null
    const dj = res?.discountTitleJson
    if (dj?.cashbackTitle?.includes('%s')) {
      const parts = dj.cashbackTitle.split('%s')
      cashbackTitleNode.value = [parts[0], dj.cashbackPrice, parts[1]]
    }

    // 优惠券
    try {
      const couponRes = await getCouponsByProduct({
        brandCode: res?.brandId,
        categoryCode: res?.categoryId,
        productCode: productCode.value,
      })
      couponRespVos.value = couponRes?.couponRespVos || []
    } catch (_) { /* ignore */ }
  } catch (_) { /* ignore */ }
}

// ====== 相似推荐 & 猜你喜欢 ======
const loadRecommend = async () => {
  try {
    const res = await getRecommendProductDetail(
      { productCode: productCode.value },
      { commonParams: commonParams.value },
    )
    recommendList.value = (res?.relevanceRec || []).slice(0, 6)
  } catch (_) { /* ignore */ }
}

// ====== 评价数量 ======
const loadEvaluate = async () => {
  try {
    const res = await getEvaluationByProduct({
      evaluationLevel: 'TOTAL',
      productCode: productCode.value,
    })
    evaluateTotalCount.value = res?.totalCount || 0
  } catch (_) { /* ignore */ }
}

// ====== 加购 / 购买 ======
const ensureLogin = () => {
  if (!hasLogin.value) {
    uni.showModal({
      title: '请先登录',
      content: '登录后才能操作哦',
      confirmText: '去登录',
      success: r => { if (r.confirm) navigate('/pages/my/index') },
    })
    return false
  }
  return true
}

const handleAddToCart = () => {
  if (!ensureLogin() || !canBuy.value) return
  uni.showToast({ title: 'SKU 弹框待实现', icon: 'none' })
}
const handleBuyNow = () => {
  if (!ensureLogin() || !canBuy.value) return
  uni.showToast({ title: 'SKU 弹框待实现', icon: 'none' })
}

// ====== 生命周期 ======
onLoad((option) => {
  productCode.value = option.productCode || ''
})

onShow(async () => {
  if (!productCode.value) return
  await loadProductDetail()
  await Promise.all([loadRecommend(), loadEvaluate()])
})

onShareAppMessage(() => ({
  title: '这个喝了都说好，你也快来尝尝吧！',
  path: `/pages-sub/product/detail?productCode=${productCode.value}`,
  imageUrl: imgPrefix + (productDetail.value.logo || ''),
}))

onShareTimeline(() => ({
  title: `${productDetail.value.name || '精选好酒'} — 快来看看吧！`,
}))
</script>

<style scoped>
/* ====== 页面结构 ====== */
.flex-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.page-scroll {
  flex: 1;
  width: 100%;
  overflow: auto;
}

.bottom-placeholder {
  height: 140rpx;
}

/* ====== 通用区块 ====== */
.detail-section {
  margin-top: 16rpx;
  background-color: #fff;
}

.section-head {
  padding: 24rpx 32rpx 16rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111;
}

/* ====== 商品主图 ====== */
.detail-swiper {
  width: 100%;
  height: 990rpx;
  background-color: #fff;
}

.swiper-img-item {
  display: flex;
  align-items: center;
}

.detail-video {
  width: 100%;
  height: 100%;
}

.swiper-img {
  width: 100%;
}

.img-tabs {
  position: absolute;
  right: 32rpx;
  bottom: 32rpx;
  display: flex;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.45);
  border-radius: 36rpx;
  padding: 6rpx;
}

/* 滑块: 蓝色胶囊, 绝对定位, 通过 transform 左右滑动 */
.img-slider {
  position: absolute;
  top: 6rpx;
  left: 6rpx;
  width: calc(50% - 6rpx);
  height: calc(100% - 12rpx);
  background-color: #241DC2;
  border-radius: 30rpx;
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 0;
}
/* 切到 "参数" 时, 滑块右移: 自身宽度(50%容器) + 两倍 padding 差抵消 = translateX(100% + 12rpx - 6rpx*2)... 简化: */
.img-tabs.is-param .img-slider {
  transform: translateX(calc(100% + 12rpx));
}

.img-tab {
  position: relative;
  z-index: 1;            /* 文字在滑块之上 */
  flex: 1;
  text-align: center;
  padding: 10rpx 32rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.65);
  transition: color 0.2s ease;
  white-space: nowrap;
}

/* 选中项: 在蓝色滑块上, 文字变白 */
.img-tab.active {
  color: #fff;
  font-weight: 600;
}

/* ====== 价格区 ====== */
.detail-section--price {
  padding: 24rpx 32rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}

.price-box {
  display: flex;
  align-items: baseline;
}

.price-num {
  font-size: 48rpx;
  font-weight: 900;
  color: #241DC2;
  line-height: 1;
}

.price-unit {
  font-size: 24rpx;
  color: #666;
  margin-left: 8rpx;
}

.price-original {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
}

/* 会员专属价区块 */
.member-price-block {
  margin-top: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.member-price-item {
  display: flex;
  align-items: center;
}

.member-price-tag {
  display: inline-block;
  padding: 4rpx 16rpx;
  font-size: 20rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #241DC2, #667eea);
  border-radius: 4rpx 0 0 4rpx;
  margin-right: 8rpx;
}

.member-price-num {
  font-size: 28rpx;
  font-weight: 700;
  color: #241DC2;
}

/* 返现提示 */
.cashback-row {
  margin-top: 16rpx;
  padding: 12rpx 16rpx;
  background-color: #FFF6EB;
  border-radius: 8rpx;
}

.cashback-text {
  font-size: 24rpx;
  color: #B26A00;
}

.cashback-highlight {
  font-weight: 700;
}

.product-name {
  display: block;
  margin-top: 20rpx;
  font-size: 32rpx;
  font-weight: 700;
  color: #111;
  line-height: 44rpx;
}

.product-subtitle {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 8rpx;
}

.ice-tag {
  display: inline-block;
  padding: 2rpx 12rpx;
  font-size: 20rpx;
  color: #0084FF;
  background-color: #E6F3FF;
  border-radius: 4rpx;
}

.subtitle-text {
  font-size: 24rpx;
  color: #666;
}

/* ====== 促销标签 ====== */
.detail-section--promotion {
  padding: 20rpx 32rpx;
}

.promotion-item {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.promotion-label {
  display: inline-block;
  padding: 2rpx 12rpx;
  font-size: 20rpx;
  color: #FFD43B;
  background-color: #FFF6EB;
  border-radius: 4rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.promotion-label--coupon {
  color: #fff;
  background-color: #241DC2;
}

.promotion-text {
  font-size: 24rpx;
  color: #333;
}

/* ====== 配送 / 服务 ====== */
.detail-section--delivery {
  padding: 24rpx 32rpx;
}

.delivery-row {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.delivery-row:last-child {
  margin-bottom: 0;
}

.delivery-label {
  width: 80rpx;
  font-size: 24rpx;
  color: #999;
  flex-shrink: 0;
}

.delivery-text {
  font-size: 24rpx;
  color: #333;
  flex: 1;
}

.delivery-time {
  font-size: 22rpx;
  color: #241DC2;
}

/* ====== 产品参数 ====== */
.params-list {
  padding: 0 32rpx 24rpx;
}

.params-item {
  display: flex;
  align-items: flex-start;
  padding: 12rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.params-item:last-child {
  border-bottom: none;
}

.params-img {
  width: 80rpx;
  height: 80rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
  background-color: #f5f5f5;
}

.params-info {
  flex: 1;
  margin-left: 16rpx;
}

.params-label {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: #333;
}

.params-value {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-top: 4rpx;
}

/* ====== 赏酒攻略 ====== */
.guide-swiper {
  width: 100%;
  height: 600rpx;
}

.guide-img {
  width: 100%;
  height: 100%;
}

/* ====== 食物搭配 ====== */
.pairing-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 32rpx 24rpx;
}

.pairing-item {
  width: calc((100% - 40rpx) / 3);
  margin-bottom: 20rpx;
  margin-right: 20rpx;
  text-align: center;
}

.pairing-item:nth-child(3n) {
  margin-right: 0;
}

.pairing-img {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 16rpx;
  background-color: #f5f5f5;
}

.pairing-name {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pairing-more {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  border-radius: 16rpx;
}

.pairing-more-text {
  font-size: 24rpx;
  color: #999;
}

/* ====== 醒酒时间 ====== */
.sobering-bar {
  margin: 0 32rpx;
  height: 12rpx;
  background-color: #f0f0f0;
  border-radius: 6rpx;
  overflow: hidden;
}

.sobering-fill {
  height: 100%;
  background: linear-gradient(90deg, #241DC2, #667eea);
  border-radius: 6rpx;
  transition: width 0.3s;
}

.sobering-times {
  display: flex;
  justify-content: space-between;
  padding: 12rpx 32rpx 24rpx;
}

.sobering-time {
  font-size: 20rpx;
  color: #999;
}

/* ====== 推荐场景 ====== */
.scene-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 32rpx 24rpx;
}

.scene-item {
  width: calc((100% - 40rpx) / 3);
  margin-bottom: 20rpx;
  margin-right: 20rpx;
  text-align: center;
}

.scene-item:nth-child(3n) {
  margin-right: 0;
}

.scene-img {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 16rpx;
  background-color: #f5f5f5;
}

.scene-name {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #333;
}

/* ====== 品酒师笔记 ====== */
.note-content {
  padding: 0 32rpx 24rpx;
  font-size: 26rpx;
  line-height: 40rpx;
  color: #333;
}

/* ====== 评价入口 ====== */
.detail-section--evaluate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
}

.evaluate-tip {
  font-size: 24rpx;
  color: #999;
}

/* ====== 商品详情长图 ====== */
.detail-intro {
  background-color: #fff;
  margin-top: 16rpx;
}

.intro-img {
  width: 100%;
  display: block;
}

/* ====== 推荐商品横滑 ====== */
.recommend-scroll {
  white-space: nowrap;
}

.recommend-list {
  display: inline-flex;
  padding: 0 32rpx 24rpx;
  gap: 16rpx;
}

.recommend-item {
  display: inline-flex;
  flex-direction: column;
  width: 200rpx;
  flex-shrink: 0;
}

.recommend-img {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
}

.recommend-name {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-price {
  margin-top: 4rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: #241DC2;
}

/* ====== 底部固定加购栏 ====== */
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  padding: 24rpx 24rpx 0;
  background-color: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.sold-out-tip {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  color: #999;
}

.bottom-actions {
  display: flex;
  flex: 1;
  align-items: center;
}

.bottom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  font-size: 26rpx;
  font-weight: 700;
}

.bottom-btn--cart,
.bottom-btn--service {
  flex-direction: column;
  width: 88rpx;
  height: 88rpx;
  gap: 2rpx;
  background-color: #fff;
  margin-right: 24rpx;
}

.bottom-btn-text {
  font-size: 20rpx;
  color: #666;
}

.bottom-btn--add,
.bottom-btn--buy {
  flex: 1;
  font-size: 28rpx;
  font-weight: 700;
  color: #241DC2;
}

.bottom-btn--add {
  background-color: #F3F4F9;
  border-radius: 88rpx 0rpx 0rpx 88rpx;
}

.bottom-btn--buy {
  background-color: #FFD01C;
  border-radius: 0rpx 48rpx 16rpx 0rpx;
}
</style>
