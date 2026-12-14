<template>
  <custom-navbar title="优惠券详情" />
  <view class="root">
    <view class="topText" v-if="details.promotionTypeCode">请在有效期内持本券到门店领取</view>
    <view class="content">
      <view class="cardBox">
        <view class="price num-font">
          {{ formatCouponValue(details) }}<text class="price-unit">{{ details.promotionTypeCode === 'DISCOUNT' ? '折' :
            '元' }}</text>
        </view>
        <view class="title">{{ details.couponName }}</view>

        <!-- 领券中心进来的: 显示领券时段 -->
        <view v-if="!codeStatus">
          <view class="timeText">有效期：{{ details.eventDateRange || '' }}</view>
          <view class="timeText">领券时段：{{ details.eventTimeRange || '' }}</view>
        </view>
        <!-- 我的券进来的: 显示生效/过期日期 -->
        <view v-else>
          <view class="timeText">有效期：{{ details.effDate }} - {{ details.expDate }}</view>
        </view>

        <view class="timeText">{{ details.simpleUsageDesc }}</view>
        <view class="fgx"></view>

        <!-- 券码展示 -->
        <view class="qyCode" v-if="codeStatus && details.qrCode">
          <!-- 条形码 (Code128) -->
          <view class="code-block">
            <view class="code-label">券码: {{ details.qrCode }}</view>
            <umi-barcode type="barcode" format="code128" :value="details.qrCode" height="140" width="620" :margin="0" />
          </view>
          <!-- 未生效遮罩 -->
          <view v-if="!details.isShow" class="failure-mask">优惠券未生效，暂不可使用</view>
        </view>

        <!-- 领券中心进来的: 领取按钮 -->
        <btn-fixed v-else :disabled="details.status !== 'NORMAL'" @click="onReceive">{{ btnLabel }}</btn-fixed>
      </view>

      <!-- 规则说明 -->
      <view class="remok">
        <view class="title">优惠券规则说明</view>
        <view class="remokText">{{ details.simpleUsageRule || '' }}</view>
      </view>
    </view>

    <!-- 去使用按钮 (悬浮居中 fixed) -->
    <btn-fixed v-if="canUse" @click="jumpToUse">去使用</btn-fixed>

    <!-- 可拖拽悬浮入口 -->
    <btn-movable v-if="showFloatBtn"
      path="/pages-sub/user/coupon/coupon"
      img="wxa4.0/my/coupon.png"
      text="优惠券"
    />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getCouponInfo, getMyCouponInfo, bindingCoupon } from '@/api/coupon'
import { toast } from '@/utils'
import { formatCouponValue, btnEnum } from './constants'
import UmiBarcode from '@/uni_modules/umi-barcode/components/umi-barcode/umi-barcode.vue'

// ===== 路由参数 =====
const eventId = ref('')
const type = ref('')          // 空=我的券详情, '1'=领券中心进来
const showFloatBtn = ref(false)

// ===== 状态 =====
const codeStatus = ref(false)   // true=显示券码, false=显示领取按钮
const details = ref({})

// ===== 计算 =====

/** 领取按钮标签 */
const btnLabel = computed(() => btnEnum[details.value.status]?.name || '')

/** 是否可以去使用 */
const canUse = computed(() => {
  const d = details.value
  if (!d.isShow || d.couponChannel == null || !d.isMiniProgram) return false
  if (d.status !== 'WAITTING_USE') return false
  if (d.promotionTypeCode === 'GIFT') return false
  return true
})

// ===== 方法 =====

/** 加载详情(领券中心进来) */
const loadCouponInfo = async () => {
  try {
    const res = await getCouponInfo({ eventId: eventId.value })
    details.value = res || {}
  } catch (e) {
    console.error('[couponDetails loadCouponInfo]', e)
  }
}

/** 加载详情(我的券进来) */
const loadMyCouponInfo = async () => {
  try {
    const res = await getMyCouponInfo({ couponNo: eventId.value })
    const data = res || {}
    // 判断 MINI_PROGRAM 渠道
    data.isMiniProgram = Array.isArray(data.couponChannel)
      ? data.couponChannel.includes('MINI_PROGRAM')
      : false
    details.value = data
  } catch (e) {
    console.error('[couponDetails loadMyCouponInfo]', e)
  }
}

/** 点击领取 */
const onReceive = async () => {
  const status = details.value.status
  if (status === 'CANCEL') return
  if (status !== 'NORMAL') {
    toast(btnEnum[status]?.text || '操作失败')
    return
  }
  try {
    await bindingCoupon({ couponCode: details.value.couponCode })
    toast('领取成功', 'success')
    // 领取成功后刷新详情
    await loadCouponInfo()
  } catch (_) {
    // request 层已 toast
  }
}

/** 去使用 → 搜索页 */
const jumpToUse = () => {
  uni.setStorageSync('couponSearch', details.value)
  uni.navigateTo({ url: '/pages-sub/search/index?from=waisong' })
}

// ===== 生命周期 =====
onLoad((option) => {
  eventId.value = option?.eventId || ''
  showFloatBtn.value = option?.showFloatBtn === 'true'

  if (!option?.type) {
    // 我的券详情 → 显示券码
    codeStatus.value = true
    loadMyCouponInfo()
  } else {
    // 领券中心进来 → 显示领取按钮
    codeStatus.value = false
    loadCouponInfo()
  }
})
</script>

<style scoped>
.root {
  width: 100vw;
  min-height: 100vh;
  background: #f5f5f5;
}

.topText {
  width: 100%;
  height: 68rpx;
  background: #FFF2ED;
  color: #FF581B;
  font-size: 24rpx;
  text-align: center;
  line-height: 68rpx;
}

.content {
  padding: 32rpx;
}

.cardBox {
  border-radius: 12rpx;
  background: #FFF;
  padding: 48rpx 0;
  position: relative;
}

.cardBox .price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  color: #FF581B;
  font-size: 80rpx;
  font-weight: 700;
}

.price-unit {
  color: #FF581B;
  font-size: 40rpx;
  font-weight: 700;
}

.cardBox .title {
  width: 520rpx;
  margin: 32rpx auto 0;
  text-align: center;
  color: #111;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 48rpx;
}

.timeText {
  color: #999;
  font-size: 28rpx;
  line-height: 42rpx;
  margin: 32rpx auto 0;
  text-align: center;
}

.fgx {
  width: 100%;
  height: 24rpx;
  background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/fgx.png') no-repeat;
  background-size: 100% 100%;
  margin: 36rpx 0;
}

/* 券码展示区 */
.code-block {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.code-label {
  margin-bottom: 32rpx;
  font-size: 24rpx;
  color: #999;
}

.failure-mask {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 300rpx;
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.remok {
  border-radius: 12rpx;
  background: #FFF;
  padding: 32rpx;
  margin-top: 36rpx;
}

.remok .title {
  color: #111;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 42rpx;
}

.remokText {
  margin-top: 16rpx;
  color: #757575;
  font-size: 24rpx;
  line-height: 36rpx;
  text-align: justify;
}
</style>
