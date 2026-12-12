<template>
  <view class="store-card-root" @click="emit('click', store)">
    <!-- 上半部分: 图片 + 信息 (flex row) -->
    <view class="store-main flex">
      <image class="store-img" :src="storeImg" mode="aspectFill" />
      <view class="store-info flex-1">
        <view class="store-head flex-between">
          <text class="store-name text-lg font-w900">{{ store.name }}</text>
          <text class="store-distance text-sm text-color-tertiary">{{ formatDistance(store.distance) }}</text>
        </view>
        <text class="store-address text-sm text-color-tertiary text-clamp-2" max-lines="2" overflow="ellipsis">{{
          store.address }}</text>
        <!-- 共享底栏: 营业时间 + 📞 + 📍 -->
        <view class="store-bottom flex-between">
          <text class="store-time text-xs text-color-tertiary">
            {{ store.beginBusiness }}-{{ store.endBusiness }}
          </text>
          <view class="flex gap-md">
            <uni-icons type="phone" size="16" color="#999" @click.stop="handlePhone" />
            <uni-icons type="location-filled" size="16" color="#999" @click.stop="handleNavigate" />
          </view>
        </view>
      </view>
    </view>

    <!-- 下半部分: delivery 专属底栏 (整条横跨卡片底部, 仅 type=delivery 时显示) -->
    <view v-if="type === 'delivery'" class="store-delivery-footer flex-between">
      <text class="status">{{ store.depotDurationStatus }}</text>
      <view class="progress">
        <text v-if="store.durationCount !== null">
          <template v-if="store.durationCount">{{ store.durationCount}}单</template>配送中</text>
      </view>
      <text class="deliver-time">
        预计
        <template v-if="store.deliveriesTime && store.deliveriesTime.includes('送达')">
          <text>{{ store.deliveriesTime.slice(0, store.deliveriesTime.indexOf('送达')) }}</text>送达
        </template>
        <text v-else>{{ store.deliveriesTime }}</text>
      </text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { bd09ToGcj02 } from '@/utils/coord'

const props = defineProps({
  /** 门店对象, 需包含 name / address / distance / beginBusiness / endBusiness / telPhone / depotLatitude / depotLongitude */
  store: { type: Object, required: true },
  /** pickup=自取门店 (共享底栏) | delivery=外送门店 (共享底栏 + 配送状态) */
  type: { type: String, default: 'pickup' },
})

const emit = defineEmits(['click']) // 仅暴露卡片整体点击事件, payload = store 对象

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

/** 门店图片, 兜底默认图 */
const storeImg = computed(() => {
  return imgPrefix + (props.store.imageRespVos?.[0]?.image || 'wxaNew/tcjk_1.png')
})

/** 距离格式化: <1000m 显示 m, 否则 km 保留一位小数 */
const formatDistance = (distance) => {
  if (!distance || distance < 0) return ''
  if (distance < 1000) return `${Math.round(distance)}m`
  return `${(distance / 1000).toFixed(1)}km`
}

/** 📞 拨打电话 */
const handlePhone = () => {
  if (!props.store.telPhone) return
  uni.makePhoneCall({ phoneNumber: props.store.telPhone })
}

/** 📍 打开三方地图导航 (bd09 → gcj02 坐标转换) */
const handleNavigate = () => {
  const { depotLatitude, depotLongitude, name, address } = props.store
  if (!depotLatitude || !depotLongitude) return
  const { lng, lat } = bd09ToGcj02(Number(depotLongitude), Number(depotLatitude))
  uni.openLocation({ latitude: lat, longitude: lng, name, address })
}
</script>

<style scoped>
/* 门店卡片根容器: flex-col 让 delivery footer 整条在底部 */
.store-card-root {
  padding: 32rpx;
  border: 2rpx solid #EFF4FE;
  border-radius: 12rpx;
  background-color: var(--color-bg-card, #fff);
}

/* 上半部分: 图片 + 信息 (flex row) */
.store-main {
  gap: 20rpx;
}

.store-img {
  width: 176rpx;
  height: 176rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
}

.store-info {
  min-width: 0;
}

.store-head {
  margin-bottom: 8rpx;
}

.store-name {
  font-size: 30rpx;
  font-weight: 600;
}

.store-distance {
  font-size: 24rpx;
}

.store-address {
  font-size: 24rpx;
  margin-bottom: 10rpx;
}

/* 共享底栏: 营业时间 + 📞 + 📍 */
.store-bottom {
  align-items: center;
  margin-top: 4rpx;
}

.store-time {
  font-size: 22rpx;
}

/* delivery 专属底栏: 整条横跨卡片底部 */
.store-delivery-footer {
  align-items: center;
  margin-top: 16rpx;
  padding-top: 12rpx;
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
}

.store-status {
  align-items: center;
}

.status-tag {
  font-size: 22rpx;
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  background-color: rgba(36, 29, 194, 0.1);
  color: var(--brand-primary, #241DC2);
}

.deliver-time {
  font-size: 24rpx;
}
</style>
