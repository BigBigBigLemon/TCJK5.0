<template>
    <half-sheet v-model:show="visible" title="活跃礼(洗车券)">
        <!-- 加载中 -->
        <view v-if="loading" class="loading-box">
            <uni-load-more status="loading" />
        </view>

        <!-- 优惠券内容 -->
        <view v-else-if="couponData && !couponData.received" class="coupon-content" @click="handleReceive">
            <image :src="`${imgPrefix}wxa4.0/other/active-gift-coppon-bg.png`" class="coupon-image" mode="widthFix" />
            <view class="coupon-info">
                <view class="coupon-name">{{ couponData.couponName }}</view>
                <view class="coupon-value">
                    <text class="coupon-symbol">¥</text>
                    <text class="coupon-price num-font">{{ couponData.couponValue }}</text>
                </view>
            </view>
            <text class="coupon-desc">{{ couponData.templateRule }}</text>
        </view>

        <!-- 已领取 -->
        <view v-else-if="couponData?.received" class="received-box">
            <view class="received-title">已领取</view>
            <view class="received-tip">优惠券已放入您的账户</view>
        </view>

        <!-- 空状态 -->
        <view v-else class="empty-box">
            <text>暂无可领取的优惠券</text>
        </view>
    </half-sheet>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getThirdCouponTemplate } from '@/api/coupon'
import { activeCarCoupon } from '@/api/user'
import { toast } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX

const props = defineProps({
    show: { type: Boolean, default: false },
})

const emit = defineEmits(['update:show', 'receive-result'])

const visible = ref(false)
const loading = ref(false)
const receiving = ref(false)
const couponData = ref(null)

// v-model 双向绑定
watch(() => props.show, (val) => {
    visible.value = val
    if (val) fetchCouponList()
})
watch(visible, (val) => emit('update:show', val))

// 打开弹窗（给外部 ref 调用用）
const open = () => { visible.value = true }
const close = () => { visible.value = false }
defineExpose({ open, close })

// ========== 业务逻辑 ==========

const fetchCouponList = async () => {
    try {
        loading.value = true
        const data = await getThirdCouponTemplate()
        if (data) {
            couponData.value = {
                activityId: data.activityId,
                couponId: data.couponId,
                couponName: data.couponName,
                pic: data.pic,
                templateRule: data.templateRule,
                couponValue: data.couponValue,
                received: false,
            }
        } else {
            couponData.value = null
        }
    } catch (e) {
        couponData.value = null
    } finally {
        loading.value = false
    }
}

const handleReceive = async () => {
    if (receiving.value) return
    receiving.value = true
    try {
        const data = await activeCarCoupon({})
        couponData.value.received = true
        emit('receive-result', {
            type: 'success',
            title: '领取成功',
            content: data.receiveTip || '优惠券已放入您的账户',
            buttons: [{ text: '查看优惠券', plain: false, event: 'viewCouponList' }],
        })
    } catch (e) {
        emit('receive-result', {
            type: 'fail',
            title: '领取失败',
            content: e?.receiveTip || '网络异常，请稍后重试',
            buttons: [{ text: '好的', plain: false, event: '' }],
        })
    } finally {
        receiving.value = false
    }
}
</script>

<style scoped>
.loading-box {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300rpx;
}

.coupon-content {
    position: relative;
    padding: 0 48rpx;
}

.coupon-image {
    width: 100%;
    margin-bottom: 24rpx;
}

.coupon-info {
    position: absolute;
    top: 0;
    left: 98rpx;
    /* 48rpx(padding) + 50rpx(原left) */
    height: 182rpx;
    display: flex;
    flex-direction: row;
    align-items: center;
}

.coupon-name {
    max-width: 300rpx;
    font-size: 28rpx;
    font-weight: 600;
    color: #333;
    line-height: 1.4;
    word-break: break-all;
}

.coupon-value {
    font-weight: 700;
    line-height: 1;
    padding-left: 38rpx;
}

.coupon-symbol {
    font-size: 32rpx;
    color: #241dc2;
}

.coupon-price {
    font-size: 70rpx;
    color: #241dc2;
}

.coupon-desc {
    margin-top: 8rpx;
    font-size: 26rpx;
    color: #666;
    line-height: 1.8;
    white-space: pre-line;
}

.empty-box {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200rpx;
    color: #999;
    font-size: 28rpx;
    padding: 0 48rpx;
}

.received-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 200rpx;
    padding: 48rpx;
    box-sizing: border-box;
}

.received-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
}

.received-tip {
    margin-top: 12rpx;
    font-size: 26rpx;
    color: #666;
}
</style>
