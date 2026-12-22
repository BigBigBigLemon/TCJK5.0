<template>
  <!-- Detail: 普通商品详情页 -->
  <view class="flex-root">

    <view class="page-scroll">
      <!-- ====== 商品主图 ====== -->
      <view class="detail-gallery">
        <swiper class="detail-swiper" :current="imgCurrent" :autoplay="false" indicator-color="rgba(255,255,255,0.4)"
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
        <view v-if="parameterImages.length" class="img-tabs" :class="{ 'right': imgTab === 'param' }">
          <!-- 滑块: 背景蓝色胶囊, 跟着 imgTab 左右滑动 -->
          <view class="img-slider"></view>
          <text class="img-tab" :class="{ active: imgTab === 'main' }" @click="imgTab = 'main'">主图</text>
          <text class="img-tab" :class="{ active: imgTab === 'param' }" @click="imgTab = 'param'">参数</text>
        </view>
      </view>

      <!-- ====== 价格区 ====== -->
      <view class="detail-section">
        <view class="price-box">
          <text class="price-num num-font"><text class="price-symbol">￥</text>{{
            formatMoney(productDetail.normalFinalTPrice) }}</text>
          <text class="price-unit">/ {{ productDetail.unitName }}</text>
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

        <!-- ====== 促销标签 ====== -->
        <view v-if="promotionList.length || couponRespVos.length">
          <view v-for="(item, i) in promotionList.slice(0, 2)" :key="'pro-' + i" class="promotion-item"
            @click="promoVisible = true">
            <image class="promotion-item-promo-edge" :src="imgPrefix + 'wxa4.0/takeout/promotionTag-before.png'"
              mode="scaleToFill" />
            <text class="promotion-label">{{ item.tag }}</text>
            <image class="promotion-item-promo-edge" :src="imgPrefix + 'wxa4.0/takeout/promotionTag-after.png'"
              mode="scaleToFill" />
            <text class="promotion-text">{{ item.name }}</text>
            <uni-icons class="promotion-arrow" type="right" size="12" color="#999" />
          </view>
          <view v-for="(item, i) in couponRespVos.slice(0, 1)" :key="'coupon-' + i" class="promotion-item"
            @click="promoVisible = true">
            <image class="promotion-item-promo-edge" :src="imgPrefix + 'wxa4.0/takeout/promotionTag-before.png'"
              mode="scaleToFill" />
            <text class="promotion-label">优惠券</text>
            <image class="promotion-item-promo-edge" :src="imgPrefix + 'wxa4.0/takeout/promotionTag-after.png'"
              mode="scaleToFill" />
            <text class="promotion-text">{{ item.couponName }}</text>
            <uni-icons class="promotion-arrow" type="right" size="12" color="#999" />
          </view>
        </view>
      </view>

      <!-- ====== 配送 / 服务 ====== -->
      <view class="detail-section detail-section--delivery">
        <view class="delivery-row">
          <text class="delivery-label">配送</text>
          <view class="delivery-info">
            <view class="delivery-line">
              <image class="delivery-line-img delivery-line-img--addr" :src="imgPrefix + 'wxa4.0/other/Location3.png'"
                mode="aspectFit" />
              <text class="delivery-text">{{ addressInfo.addressName || '请选择配送地址' }}</text>
            </view>
            <view v-if="!productDetail.slowWillCompensate" class="delivery-line delivery-line--bg">
              <image class="delivery-line-img delivery-line-img--time"
                :src="imgPrefix + 'wxa4.0/takeout/confirmOrder/manbipei.png'" mode="widthFix" />
              <text>{{ productDetail.deliveryTimeTip }}</text>
            </view>
          </view>
        </view>
        <view class="delivery-row">
          <text class="delivery-label">服务</text>
          <text class="delivery-text">{{ productDetail.deliveryServiceText || '到店自提 / 外送' }}</text>
        </view>
      </view>

      <!-- ====== 产品参数 ====== -->
      <view v-if="productDetail.extendProducts?.length" class="detail-section detail-section--params">
        <view class="section-title" @click="paramsVisible = true">产品参数<uni-icons class="promotion-arrow" type="right"
            size="16" color="#111" />
        </view>
        <view class="params-list">
          <template v-for="(item, i) in productDetail.extendProducts.slice(0, 3)" :key="'param-' + i">
            <view class="params-item">
              <image class="params-img" lazy-load :src="imgPrefix + item.picUrlName" mode="aspectFill" />
              <view class="params-info">
                <view class="params-label">{{ item.label }}</view>
                <view class="params-value">{{ item.value }}</view>
              </view>
            </view>
            <view v-if="i < 2" class="params-divider"></view>
          </template>
        </view>
      </view>

      <!-- ====== 赏酒攻略 / 食物搭配 / 醒酒时间 / 推荐场景 / 品酒师笔记 ====== -->
      <view class="detail-section"
        v-if="productDetail.wineAppreciationGuideImages?.length || productDetail.foodPairing?.length || productDetail.soberingTime || productDetail.recommendScenarios?.length || productDetail.wineMaster?.length || productDetail.wineMaster?.length">
        <template v-if="productDetail.wineAppreciationGuideImages?.length">
          <swiper class="guide-swiper">
            <swiper-item v-for="(img, i) in productDetail.wineAppreciationGuideImages" :key="'guide-' + i">
              <image class="guide-img" lazy-load :src="imgPrefix + img" mode="aspectFit" />
            </swiper-item>
          </swiper>
        </template>

        <!-- 食物搭配 -->
        <template v-if="productDetail.foodPairing?.length">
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
              <uni-icons type="bottom" size="12" color="#999" />
            </view>
          </view>
        </template>

        <!-- 建议醒酒时间 -->
        <template v-if="productDetail.soberingTime">
          <view class="section-head">
            <text class="section-title">建议醒酒时间</text>
          </view>
          <view class="sobering-bar">
            <view class="sobering-fill" :style="{ width: soberingWidth }">
              <image class="sobering-thumb" :src="imgPrefix + 'wxa4.0/other/sobering-progress.png'" mode="aspectFit" />
            </view>
          </view>
          <view class="sobering-times">
            <text v-for="item in soberingTimes" :key="item.name" class="sobering-time">{{ item.name }}</text>
          </view>
        </template>

        <!-- 推荐场景 -->
        <template v-if="productDetail.sceneRecommendation?.length">
          <view class="section-head">
            <text class="section-title">推荐场景</text>
          </view>
          <scroll-view scroll-x enable-flex class="scene-list">
            <view v-for="(item, i) in productDetail.sceneRecommendation" :key="'scene-' + i" class="scene-item">
              <image class="scene-img" lazy-load :src="imgPrefix + item.logo" mode="aspectFill" />
              <text class="scene-name">{{ item.name }}</text>
            </view>
          </scroll-view>
        </template>

        <!-- 品酒师笔记 -->
        <view v-if="productDetail.suggestion" class="suggestion">
          <image class="suggestion-bg" :src="imgPrefix + 'wxa4.0/other/suggestion-bgimg.png'" mode="aspectFit" />
          <view class="note-content">品酒师笔记</view>
          <view class="note-content">{{ productDetail.suggestion }}</view>
        </view>
      </view>
      <!-- ====== 用户评价入口 ====== -->
      <view v-if="evaluateTotalCount > 0" class="detail-section detail-section--evaluate" @click="toEvaluation">
        <text class="section-title" :style="{ marginBottom: 0 }">用户评价({{ evaluateTotalCount }})</text>
        <view class="evaluate-tip"><text>全部评价</text><uni-icons class="promotion-arrow" type="right" size="12"
            color="#999" />
        </view>
      </view>

      <!-- ====== 商品详情长图 ====== -->
      <view v-if="productDetail.introImages?.length" class="detail-intro">
        <image v-for="(img, i) in productDetail.introImages" :key="'intro-' + i" class="intro-img" lazy-load
          :src="imgPrefix + img" mode="widthFix" />
      </view>

      <!-- ====== 推荐商品 (相似推荐 + 猜你喜欢) ====== -->
      <view v-if="recommendList.length">
        <view class="section-head">
          <text class="section-title pl-32">相似推荐</text>
        </view>
        <view class="goods-list goods-list--triple">
          <goods-card v-for="item in recommendList" :key="item.productCode" :item="item" :showTags="false"
            class="goods-item" @click="toDetail" />
        </view>
      </view>
      <view v-if="likeList.length">
        <view class="section-head">
          <text class="section-title pl-32">猜你喜欢</text>
        </view>
        <view class="goods-list">
          <goods-card v-for="item in likeList" :key="item.productCode" :item="item" class="goods-item"
            :fixed-img-height="false" @click="toDetail" />
        </view>
      </view>

      <!-- 底部占位 (给固定加购栏留空间) -->
      <view class="bottom-placeholder" />
    </view>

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

    <!-- 促销活动弹窗 -->
    <DialogPromotion v-model:show="promoVisible" :promotionList="productDetail.promotionBasicInfoVos"
      :couponList="couponRespVos" />
    <!-- 商品参数弹窗 -->
    <DialogParams v-model:show="paramsVisible" :params="productDetail.extendProducts" />
    <!-- SKU 弹窗 -->
    <DialogSku v-model:show="skuVisible" :sku-detail="productDetail" :common-params="commonParams"
      :btn-add-shop-text="skuIsBuyNow ? '立即购买' : '加入购物车'" :is-buy-now="skuIsBuyNow"
      buy-now-url="/pages-sub/takeout/confirmOrder/index" />
  </view>
</template>

<script setup>
import DialogParams from './components/dialog-params.vue'
import DialogPromotion from './components/dialog-promotion.vue'
import DialogSku from '@/components/dialog-sku/dialog-sku.vue'
import { computed, ref, watch } from 'vue'
import { formatMoney } from '@/utils'
import { getCouponsByProduct } from '@/api/coupon'
import { getEvaluationByProduct } from '@/api/order'
import { getNavInfo } from '@/utils/nav'
import { navigate } from '@/utils/navigator'
import { onLoad, onShow, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { useUserStore } from '@/store/user'
import { getProductDetail, getRecommendProductDetail } from '@/api/product'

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
const likeList = ref([])
const couponRespVos = ref([])
const evaluateTotalCount = ref(0)
const imgCurrent = ref(0)
const imgTab = ref('main')   // main / param
const foodPairingMore = ref(false)
const addressInfo = computed(() => addressStore.chosenAddress || {})

// ====== 弹窗状态 ======
const promoVisible = ref(false)
const paramsVisible = ref(false)
const skuVisible = ref(false)
const skuIsBuyNow = ref(false)


/** 底部固定栏 padding-bottom: max(32rpx, 安全区底部), 统一用 px 计算 */
const bottomBarPadding = computed(() => {
  const { safeBottomInset } = getNavInfo()
  return Math.max(16, safeBottomInset / 2) + 'px'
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
const toDetail = (item) => {
  const code = typeof item === 'string' ? item : item.productCode
  uni.redirectTo({ url: `/pages-sub/product/detail?productCode=${code}` })
}
const toCart = () => {
  navigate('/pages/my/index')  // 新项目购物车在 tabBar
}
const toService = () => {
  const url = encodeURIComponent('https://kf.tcjk.com/index/index/chat?client=wxa')
  uni.navigateTo({ url: `/pages-sub/common/webview?url=${url}` })
}
const toEvaluation = () => {
  uni.navigateTo({ url: `/pages-sub/product/evaluation?productCode=${productDetail.value.productCode}` })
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
    recommendList.value = res?.relevanceRec || []
    likeList.value = res?.userRec || []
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
  skuIsBuyNow.value = false
  skuVisible.value = true
}
const handleBuyNow = () => {
  if (!ensureLogin() || !canBuy.value) return
  skuIsBuyNow.value = true
  skuVisible.value = true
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
  background-color: #F5F5F5;
}

.page-scroll {
  flex: 1;
  width: 100%;
  overflow: auto;
}

.bottom-placeholder {
  height: 240rpx;
}

/* ====== 通用区块 ====== */
.detail-section {
  padding: 24rpx 32rpx;
  margin: 12rpx 24rpx;
  border-radius: 12rpx;
  background-color: #fff;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  font-weight: 700;
  color: #111;
  margin-bottom: 22rpx;
}

.pl-32 {
  padding-left: 32rpx;
}

/* ====== 商品主图 ====== */
.detail-gallery {
  position: relative;
  margin-bottom: 12rpx;
}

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
  display: flex;
  position: absolute;
  right: 32rpx;
  bottom: 32rpx;
  padding: 4rpx 6rpx;
  background-color: #E9E9E9;
  border-radius: 36rpx;
}

/* 滑块: 蓝色胶囊, 宽度 = 半个容器内容区, translateX(100%) = 精确滑一个 tab */
.img-slider {
  position: absolute;
  top: 4rpx;
  left: 4rpx;
  width: calc((100% - 8rpx) / 2);
  height: calc(100% - 8rpx);
  background-color: #1144C9;
  border-radius: 32rpx;
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 0;
}

/* 右移一个 tab 宽度 (translateX 百分比相对自身宽度) */
.img-tabs.right .img-slider {
  transform: translateX(100%);
}

.img-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36rpx;
  padding: 0 16rpx;
  font-size: 22rpx;
  border-radius: 20rpx;
}

/* 选中项: 在蓝色滑块上, 文字变白 */
.img-tab.active {
  color: #fff;
  font-weight: 600;
}

/* ====== 价格区 ====== */
.price-box {
  display: flex;
  align-items: flex-end;
}

.price-num {
  font-size: 48rpx;
  font-weight: 900;
  line-height: 1;
}

.price-symbol {
  font-size: 24rpx;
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
  font-size: 24rpx;
  gap: 8rpx;
  margin: 12rpx 0;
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
  color: #999;
}

/* ====== 促销标签 ====== */
.promotion-item {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.promotion-label {
  box-sizing: border-box;
  border-top: 1rpx solid #FF581B;
  border-bottom: 1rpx solid #FF581B;
  padding: 0 6rpx;
  font-size: 20rpx;
  line-height: 36rpx;
  color: #FF581B;
}

.promotion-text {
  font-size: 24rpx;
  color: #111;
  padding-left: 12rpx;
}

.promotion-item-promo-edge {
  width: 6px;
  height: 39rpx;
}

.promotion-arrow {
  margin-left: auto;
  flex-shrink: 0;
}

/* ====== 配送 / 服务 ====== */
.delivery-row {
  display: flex;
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
}

.delivery-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.delivery-line {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.delivery-line--bg {
  background-color: #f5f5f5;
  height: 46rpx;
  color: #757575;
  font-size: 20rpx;
}

.delivery-line-img {
  flex-shrink: 0;
}

.delivery-line-img--addr {
  width: 36rpx;
  height: 36rpx;
}

.delivery-line-img--time {
  width: 88rpx;
  height: 46rpx;
}

/* ====== 产品参数 ====== */
.params-list {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.params-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22rpx;
  flex: 1;
}

.params-divider {
  width: 1rpx;
  height: 36rpx;
  background-color: #eee;
  align-self: center;
  margin: 0 26rpx;
}

.params-img {
  width: 60rpx;
  height: 60rpx;
  flex-shrink: 0;
}

.params-label {
  font-size: 20rpx;
  color: #757575;
}

.params-value {
  font-size: 22rpx;
  color: #241DC2;
  font-weight: 700;
}

/* ====== 赏酒攻略 ====== */
.guide-swiper {
  height: 266rpx;
  margin: -24rpx -32rpx 32rpx;
}

.guide-img {
  width: 100%;
  height: 100%;
}

/* ====== 食物搭配 ====== */
.pairing-list {
  display: flex;
  flex-wrap: wrap;
  margin: 24rpx 0;
  gap: 16rpx;
}

.pairing-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: calc((100% - 48rpx)/4);
  height: 144rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
}

.pairing-img {
  width: 56rpx;
  height: 56rpx;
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
  flex-direction: row;
  background-color: #f5f5f5;
  border-radius: 16rpx;
}

.pairing-more-text {
  display: flex;
  align-items: center;
  font-size: 22rpx;
}

/* ====== 醒酒时间 ====== */
.sobering-bar {
  margin: 0 32rpx;
  height: 12rpx;
  background-color: #f0f0f0;
  border-radius: 6rpx;
}

.sobering-fill {
  position: relative;
  height: 100%;
  border-radius: 6rpx;
  background-color: #241DC2;
}

.sobering-thumb {
  position: absolute;
  top: -16rpx;
  right: -16rpx;
  width: 48rpx;
  height: 48rpx;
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
  white-space: nowrap;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
}

.scene-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 200rpx;
  margin-right: 20rpx;
  vertical-align: top;
}

.scene-img {
  width: 200rpx;
  height: 300rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.scene-name {
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #333;
}

/* ====== 品酒师笔记 ====== */
.suggestion {
  position: relative;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
  background-color: #F5F5F5;
  padding: 0 32rpx 24rpx;
}

.suggestion-bg {
  position: absolute;
  top: 0;
  right: 0;
  width: 230rpx;
  height: 233rpx;
  z-index: 0;
}

.suggestion .note-content {
  position: relative;
  z-index: 1;
}

.note-content {
  line-height: 40rpx;
  font-size: 24rpx;
  color: #757575;
  padding-top: 22rpx;
}

/* ====== 评价入口 ====== */
.detail-section--evaluate {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.evaluate-tip {
  display: flex;
  font-size: 24rpx;
  color: #999;
}

/* ====== 商品详情长图 ====== */
.detail-intro {
  background-color: #fff;
  margin: 16rpx 0;
}

.intro-img {
  width: 100%;
  display: block;
}

/* ====== 推荐商品 ====== */
.goods-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 32rpx 24rpx;
  gap: 16rpx;
}

.goods-item {
  width: calc((100% - 16rpx) / 2);
}

.goods-list--triple .goods-item {
  width: calc((100% - 16rpx * 2) / 3);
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
