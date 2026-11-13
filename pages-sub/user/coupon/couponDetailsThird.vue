<template>
  <view class="root">
    <view class="topText">请在有效期内持本券到门店领取</view>
    <view class="content">
      <view class="cardBox">
        <view class="price nf700">{{ info.couponValue }}元</view>
        <view class="title">{{ info.couponName }}</view>
        <view class="timeText">有效期：{{ info.effectiveStartTime }} - {{ info.effectiveEndTime }}</view>
        <view class="fgx"></view>

        <!-- 券码 -->
        <view class="qyCode">
          <view class="codeNum">券码：{{ info.couponCode || '' }}</view>
          <view class="copyBtn" v-if="info.couponCode" @click="copyCode">点击复制券码</view>
          <view v-if="!info.isShow" class="failure-mask">优惠券未生效，暂不可使用</view>
        </view>
      </view>

      <!-- 查看适用门店 -->
      <view class="btnBox" @click="toAvailableStores">查看适用门店</view>

      <!-- 规则说明 -->
      <view class="remok">
        <view class="title">优惠券规则说明</view>
        <view class="remokText">{{ info.couponRule || '' }}</view>
      </view>

      <!-- 清洗服务流程(可选) -->
      <view class="remok" v-if="info.couponUseRule">
        <view class="title">清洗服务流程</view>
        <view class="remokText">{{ info.couponUseRule }}</view>
      </view>
    </view>

    <floatBtn v-if="showFloatBtn" />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { toast } from '@/utils'
import floatBtn from './components/floatBtn.vue'

// ===== 路由参数 =====
const showFloatBtn = ref(false)

// ===== 状态 =====
const info = ref({})

// ===== 方法 =====

const copyCode = () => {
  if (!info.value.couponCode) return
  uni.setClipboardData({
    data: info.value.couponCode,
    success: () => toast('券码已复制', 'success'),
  })
}

const toAvailableStores = () => {
  uni.navigateTo({
    url: '/pages-sub/user/coupon/availableStores',
  })
}

// ===== 生命周期 =====
onLoad((option) => {
  showFloatBtn.value = option?.showFloatBtn === 'true'
  // 从 coupon.vue 跳转时已 setStorageSync('thirdCouponInfo', item)
  info.value = uni.getStorageSync('thirdCouponInfo') || {}
})
</script>

<style lang="less" scoped>
.root {
  width: 100vw;
  min-height: 100vh;
  background: #f5f5f5;

  .topText {
    width: 100%; height: 68rpx;
    background: #FFF2ED; color: #FF581B;
    font-size: 24rpx; text-align: center; line-height: 68rpx;
  }

  .content {
    padding: 32rpx;

    .cardBox {
      border-radius: 12rpx; background: #FFF;
      padding: 48rpx 0; position: relative;

      .price {
        color: #FF581B; font-size: 80rpx; font-weight: 700;
        text-align: center;
      }

      .title {
        width: 520rpx; margin: 32rpx auto 0;
        text-align: center; color: #111;
        font-size: 32rpx; font-weight: 700; line-height: 48rpx;
      }

      .timeText {
        color: #999; font-size: 28rpx; line-height: 42rpx;
        margin: 32rpx auto 0; text-align: center;
      }

      .fgx {
        width: 100%; height: 24rpx;
        background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/fgx.png') no-repeat;
        background-size: 100% 100%;
        margin: 36rpx 0;
      }

      .qyCode {
        .codeNum {
          text-align: center; line-height: 42rpx;
          color: #111; font-size: 28rpx; font-weight: 500;
        }
        .copyBtn {
          margin: 24rpx auto 0;
          width: 320rpx; height: 72rpx;
          border-radius: 36rpx; background: #241DC2;
          color: #fff; font-size: 26rpx; font-weight: 500;
          text-align: center; line-height: 72rpx;
        }
        .failure-mask {
          position: absolute; bottom: 0; left: 0;
          width: 100%; height: 300rpx;
          background-color: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700;
        }
      }
    }

    .btnBox {
      width: 560rpx; height: 88rpx; margin: 36rpx auto 0;
      border-radius: 44rpx; background: #241DC2;
      color: #fff; font-size: 28rpx; font-weight: 500;
      text-align: center; line-height: 88rpx;
    }

    .remok {
      border-radius: 12rpx; background: #FFF;
      padding: 32rpx; margin-top: 36rpx;

      .title {
        color: #111; font-size: 28rpx; font-weight: 500; line-height: 42rpx;
      }
      .remokText {
        margin-top: 16rpx;
        color: #757575; font-size: 24rpx; line-height: 36rpx;
        text-align: justify; white-space: pre-wrap;
      }
    }
  }
}
</style>
