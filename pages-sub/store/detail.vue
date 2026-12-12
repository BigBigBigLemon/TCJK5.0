<template>
  <view class="flex-root">
    <custom-navbar title="门店详情" />

    <!-- 主滚动区 (webview renderer, 用 scroll-view 统一规范) -->
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 图片轮播 -->
      <swiper class="detail-swiper" circular autoplay indicator-dots indicator-color="rgba(255,255,255,0.5)"
        indicator-active-color="#fff">
        <swiper-item v-for="(item, index) in imageList" :key="index" @click="previewImage(index)">
          <image class="swiper-img" :src="imgPrefix + item" mode="aspectFill" />
        </swiper-item>
      </swiper>

      <!-- 标题区 -->
      <view class="titlebox">
        <text class="title">{{ storeDetail.name }}</text>
        <view v-if="storeDetail.managerQualificationImages?.length" class="aptitude" @click="jumpToCertificate">
          <image class="aptitude-icon" :src="imgPrefix + 'wxa4.0/other/icon-aptitude.png'" mode="aspectFit" />
          <text>证照资质</text>
        </view>
      </view>

      <!-- 地址区 (带背景图) -->
      <view class="address-box">
        <image class="address-bg absolute inset-0 z-neg" :src="imgPrefix + 'wxa4.0/takeout/map-bgimg.png'"
          mode="scaleToFill" />
        <view class="address-content">
          <text class="address">{{ storeDetail.address }}</text>
          <view class="address-info">
            <view class="flex items-center gap-xs">
              <image class="info-icon" :src="imgPrefix + 'wxa4.0/other/icon-time.png'" mode="aspectFit" />
              <text>{{ storeDetail.beginBusiness }}-{{ storeDetail.endBusiness }}</text>
            </view>
            <view class="flex items-center gap-xs" @click="makePhoneCall(storeDetail.telPhone)">
              <image class="info-icon" :src="imgPrefix + 'wxa4.0/other/icon-tel.png'" mode="aspectFit" />
              <text>{{ storeDetail.telPhone || '-' }}</text>
            </view>
          </view>
        </view>
        <image class="address-nav" :src="imgPrefix + 'wxa4.0/other/Location3.png'" mode="scaleToFill"
          @click="openMap" />
      </view>

      <!-- 店长图片区 -->
      <view v-if="managerImageList.length" class="manager-images">
        <image v-for="(item, index) in managerImageList" :key="index" :src="imgPrefix + item" mode="widthFix"
          class="manager-img" @click="previewManagerImage(index)" />
      </view>

      <!-- 底部占位, 联系区域 fixed 会遮挡 -->
      <view style="height: 160rpx" />
    </scroll-view>

    <!-- 底部联系栏 (fixed) -->
    <view class="contact-bar">
      <view class="contact-item" @click="makePhoneCall(storeDetail.telPhone)">
        <image class="contact-icon" :src="imgPrefix + 'wxa4.0/other/icon-dianhua.png'" mode="aspectFit" />
        <text class="contact-label contact-label--tel">拨打电话</text>
      </view>
      <view class="contact-divider" />
      <view class="contact-item" @click="wxPopupShow = true">
        <image class="contact-icon" :src="imgPrefix + 'wxa4.0/other/icon-weixin.png'" mode="aspectFit" />
        <text class="contact-label contact-label--wx">微信联系</text>
      </view>
    </view>

    <!-- 微信二维码弹框 (half-sheet 底部弹层, 全局自动注入) -->
    <half-sheet v-model:show="wxPopupShow" title="添加微信" :max-height="'70vh'" :hide-tab-bar="false" :show-close="true">
      <view class="wx-sheet-content flex-col-center">
        <image class="wx-sheet-img" :src="imgPrefix + (storeDetail.managerWechatImage || 'wxaNew/tcjk_1.png')"
          mode="aspectFit" />
      </view>
    </half-sheet>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { bd09ToGcj02 } from '@/utils/coord'
import { navigate, decodeRouteData } from '@/utils/navigator'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

// ====== 路由参数解析 ======
const storeDetail = ref({})

onLoad((options) => {
  // decodeRouteData 自动处理 encodeURIComponent + JSON.parse + 长 payload Storage fallback
  storeDetail.value = decodeRouteData(options)
  console.dir(storeDetail.value)
})

// ====== computed: 图片列表 (兜底默认图) ======
const imageList = computed(() => {
  const imgs = storeDetail.value.imageRespVos
  if (!imgs?.length) return ['wxaNew/tcjk_1.png']
  return imgs.map((i) => i.image || i)
})

const managerImageList = computed(() => {
  const list = storeDetail.value.managerImages
  if (!list?.length) return ['wxaNew/tcjk_1.png']
  return list
})

// ====== 弹框状态 ======
const wxPopupShow = ref(false)

// ====== 交互方法 ======

/** 📞 拨打电话 */
const makePhoneCall = (phone) => {
  if (!phone) return
  uni.makePhoneCall({ phoneNumber: phone })
}

/** 📍 打开三方地图导航 (bd09 → gcj02 坐标转换) */
const openMap = () => {
  const { depotLatitude, depotLongitude, name, address } = storeDetail.value
  if (!depotLatitude || !depotLongitude) return
  const { lng, lat } = bd09ToGcj02(Number(depotLongitude), Number(depotLatitude))
  uni.openLocation({ latitude: lat, longitude: lng, name, address })
}

/** 🖼️ 预览门店轮播图 */
const previewImage = (current) => {
  const urls = imageList.value.map((i) => imgPrefix + i)
  uni.previewImage({ urls, current })
}

/** 🖼️ 预览店长图片 */
const previewManagerImage = (current) => {
  const urls = managerImageList.value.map((i) => imgPrefix + i)
  uni.previewImage({ urls, current })
}

/** 📄 跳转到证照资质 (用 navigate() 让 LEGACY_PATH_REWRITE 自动映射老路径) */
const jumpToCertificate = () => {
  if (!storeDetail.value.managerQualificationImages?.length) return
  uni.setStorageSync('managerQualificationImages', storeDetail.value.managerQualificationImages)
  navigate('/pages_takeout/store/certificate')
}
</script>

<style scoped>
/* Skyline/WebView 通用 flex-root */
.flex-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.page-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

/* ===== 轮播 ===== */
.detail-swiper {
  height: 456rpx;
}

.swiper-img {
  width: 100%;
  height: 456rpx;
}

/* ===== 标题区 ===== */
.titlebox {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0 48rpx;
  margin-top: 40rpx;
}

.titlebox .title {
  line-height: 54rpx;
  font-size: 36rpx;
  font-weight: 700;
}

.aptitude {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  margin-left: 20rpx;
  line-height: 54rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #757575;
}

.aptitude-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 4rpx;
}

/* ===== 地址区 ===== */
.address-box {
  position: relative;
  display: flex;
  align-items: stretch;
  padding: 32rpx 164rpx 32rpx 32rpx;
  margin: 24rpx 32rpx 38rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.address-bg {
  width: 100%;
  height: 100%;
  z-index: -1;
}

.address-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.address-box .address {
  line-height: 40rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.address-info {
  display: flex;
  align-items: center;
  margin-top: 18rpx;
  gap: 32rpx;
  font-size: 12px;
  font-weight: 500;
}

.info-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 4rpx;
}

.address-nav {
  position: absolute;
  top: 0;
  right: 24rpx;
  bottom: 0;
  width: 112rpx;
  height: 112rpx;
  margin: auto 0;
}

/* ===== 店长图片 ===== */
.manager-images {
  display: flex;
  flex-direction: column;
}

.manager-img {
  width: 100%;
}

/* ===== 底部联系栏 (fixed) ===== */
.contact-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  width: 100%;
  height: 104rpx;
  background-color: #fff;
  box-shadow: 0 -10rpx 40rpx 0 rgba(31, 40, 51, 0.05);
  z-index: 50;
}

.contact-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10rpx 0;
  gap: 16rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.contact-divider {
  width: 2rpx;
  height: 28rpx;
  background-color: #999;
}

.contact-icon {
  width: 56rpx;
  height: 56rpx;
}

.contact-label--tel {
  color: #1C1799;
}

.contact-label--wx {
  color: #039902;
}

/* ===== 微信弹框 (half-sheet 插槽内容) ===== */
.wx-sheet-content {
  padding: 32rpx 48rpx 0;
  gap: 24rpx;
}

.wx-sheet-img {
  width: 510rpx;
  height: 510rpx;
}
</style>
