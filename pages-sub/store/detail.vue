<template>
  <view class="flex-root">
    <custom-navbar :title="storeData.name || '门店详情'" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 门店图片轮播 -->
      <swiper v-if="images.length" class="store-swiper" circular @click="previewImages(currentImgIndex)">
        <swiper-item v-for="(img, i) in images" :key="i" @click="previewImages(i)">
          <image class="store-img" :src="img" mode="aspectFill" />
        </swiper-item>
      </swiper>

      <!-- 标题 + 证照资质 -->
      <view class="store-title-box px-md py-md bg-card">
        <text class="store-title text-xl font-w900">{{ storeData.name }}</text>
        <text v-if="storeData.managerQualificationImages?.length" class="aptitude text-sm text-color-secondary" @click="jumpToCertificate">证照资质</text>
      </view>

      <!-- 地址 + 营业时间 + 电话 + 导航 -->
      <view class="store-address-box px-md py-md bg-card">
        <text class="store-address text-color-primary">{{ storeData.address }}</text>
        <view class="store-meta flex-between mt-sm">
          <text class="text-sm text-color-tertiary">{{ storeData.beginBusiness }}-{{ storeData.endBusiness }}</text>
          <image v-if="storeData.telPhone" class="icon-btn" src="/static/images/other/icon-tel.png" mode="aspectFill" @click="makePhone" />
        </view>
      </view>

      <!-- 店长/门店照片 -->
      <view v-if="managerImages.length" class="manager-wrap px-md py-md bg-card mt-sm">
        <text class="text-sm text-color-secondary mb-sm">门店环境</text>
        <view class="manager-images flex flex-wrap gap-sm">
          <image
            v-for="(img, i) in managerImages"
            :key="i"
            class="manager-img"
            :src="img"
            mode="widthFix"
            @click="previewImages(images.length + i)"
          />
        </view>
      </view>

    </scroll-view>

    <!-- 底部操作栏: 拨打电话 + 微信联系 -->
    <action-bar>
      <view class="flex gap-md" style="width: 100%;">
        <view class="action-btn flex-1" @click="makePhone">拨打电话</view>
        <view class="action-btn action-btn--primary flex-1" @click="openMap">导航到店</view>
      </view>
    </action-bar>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { bd09ToGcj02 } from '@/utils/coord'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

// ====== 路由参数 ======
const storeData = ref({})

// ====== 派生: 图片列表 ======
const images = computed(() => {
  const list = storeData.value.imageRespVos || []
  if (!list.length) return [`${imgPrefix}wxaNew/tcjk_1.png`]
  return list.map((i) => `${imgPrefix}${i.image}`)
})

// ====== 派生: 店长/门店照片 ======
const managerImages = computed(() => {
  const list = storeData.value.managerImages || []
  if (!list.length) return []
  return list.map((i) => `${imgPrefix}${i}`)
})

// ====== 操作 ======
const makePhone = () => {
  if (!storeData.value.telPhone) return
  uni.makePhoneCall({ phoneNumber: storeData.value.telPhone })
}

const openMap = () => {
  // depotLongitude/depotLatitude 是百度 BD09 坐标 → 转腾讯 GCJ02
  const gcj = bd09ToGcj02(storeData.value.depotLongitude, storeData.value.depotLatitude)
  uni.openLocation({
    latitude: Number(gcj.lat),
    longitude: Number(gcj.lng),
    name: storeData.value.name,
    address: storeData.value.address,
  })
}

const previewImages = (index) => {
  const allImages = [...images.value, ...managerImages.value]
  if (!allImages.length) return
  uni.previewImage({ urls: allImages, current: index })
}

const jumpToCertificate = () => {
  uni.setStorageSync('managerQualificationImages', storeData.value.managerQualificationImages)
  uni.navigateTo({ url: '/pages-sub/common/webview?url=https://example.com/certificate' })
}

// ====== 生命周期 ======
onLoad((option) => {
  if (option?.storeData) {
    storeData.value = JSON.parse(decodeURIComponent(option.storeData))
  }
})
</script>

<style scoped>
/* Skyline 滚动页面强制布局 */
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

/* 轮播 */
.store-swiper {
  width: 100%;
  height: 500rpx;
}
.store-img {
  width: 100%;
  height: 100%;
}

/* 标题 */
.store-title-box {
  align-items: center;
}
.store-title {
  flex: 1;
  font-size: 34rpx;
  font-weight: 700;
}
.aptitude {
  font-size: 24rpx;
  color: var(--color-text-secondary, #666);
}

/* 地址 */
.store-address-box {
  margin-top: 10rpx;
}
.store-address {
  font-size: 28rpx;
  color: var(--color-text-primary, #111);
}
.store-meta {
  align-items: center;
}
.icon-btn {
  width: 48rpx;
  height: 48rpx;
}

/* 店长图片 */
.manager-wrap {
  margin-top: 10rpx;
}
.manager-img {
  width: 220rpx;
  border-radius: 12rpx;
}

/* 底部按钮 */
.action-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 44rpx;
  background-color: rgba(0, 0, 0, 0.05);
  font-size: 30rpx;
}
.action-btn--primary {
  background-color: var(--brand-primary, #241DC2);
  color: #fff;
}
</style>
