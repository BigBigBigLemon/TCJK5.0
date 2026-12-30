<template>
    <view class="flex-root result-root" :class="vipType">
        <!-- 付款结果 -->
        <view class="payresult">
            <view class="payresult-top">
                <text class="success-icon"></text>
                <text class="success-title">付款成功</text>
                <text class="success-tip" :class="payInfoData.deliverType">
                    <text class="tip-tag">{{ deliverTypeLabel }}</text>
                    我们将尽快为您准备商品
                </text>
                <text class="order-no">订单编号：{{ payInfoData.orderCode }}</text>
            </view>

            <view class="divider"></view>

            <view class="payresult-bottom">
                <text class="pay-amount">
                    实付
                    <text class="pay-value">￥{{ payAmount }}</text>
                </text>
                <text class="privilege-bar" v-if="orderDetail.discountTitleFormat">
                    {{ orderDetail.discountTitleFormat }}
                </text>
                <view class="btn-box">
                    <button class="result-btn" @click="goOrderList">查看订单</button>
                    <button class="result-btn" @click="goHome">回到首页</button>
                </view>
            </view>
        </view>

        <!-- 广告位 -->
        <image v-if="adImage" class="ad-image" :src="adImage" mode="widthFix" @click="handleAdClick" />

        <!-- 好酒推荐 -->
        <view class="recommend">
            <text class="recommend-title">好酒推荐</text>
            <scroll-view scroll-x class="recommend-scroll" @scroll="onRecommendScroll">
                <view class="recommend-item" v-for="item in recommendList" :key="item.productCode"
                    @click="goProductDetail(item)">
                    <image class="recommend-img" :src="imgPrefix + item.logo" mode="aspectFill" />
                    <view class="recommend-info">
                        <text class="recommend-name">{{ item.name }}</text>
                        <view class="recommend-price-row">
                            <text class="recommend-price">￥{{ formatMoney(item.normalFinalTPrice) }}</text>
                            <text class="recommend-origin" v-if="item.normalFinalTPrice < item.normalFinalPrice">
                                ￥{{ formatMoney(item.normalFinalPrice) }}
                            </text>
                        </view>
                    </view>
                </view>
            </scroll-view>
            <view class="indicator">
                <view v-for="(item, index) in recommendList" :key="index" class="indicator-dot"
                    :class="{ 'indicator-dot--active': index === indicatorAct }"></view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onUnload, onBackPress } from '@dcloudio/uni-app'
import { getStorage, removeStorage } from '@/utils/storage'
import { formatMoney } from '@/utils'
import { getOrderByCode } from '@/api/order'
import { getRecommendProducts } from '@/api/product'
import { getVipType } from './helpers'
import { useUserStore } from '@/store/user'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

const payInfoData = ref({})
const orderDetail = ref({})
const recommendList = ref([])
const indicatorAct = ref(0)
const adImage = ref('')
const adUrl = ref('')

const vipType = computed(() => getVipType(userStore.userInfo?.type))
const deliverTypeLabel = computed(() =>
    payInfoData.value.deliverType === 'USER_TRANSPORT' ? '自提' : '配送'
)
const payAmount = computed(() => {
    const d = payInfoData.value
    if (d.composeFlag) return formatMoney(d.otherPayAmount)
    return formatMoney(d.payableTotalAmount)
})

const fetchOrderDetail = async () => {
    if (!payInfoData.value.orderCode) return
    const data = await getOrderByCode({ orderCode: payInfoData.value.orderCode })
    const detail = data || {}
    if (detail.discountTitleJson) {
        let format = detail.discountTitleJson.discountTitle || ''
        if (format.includes('%s')) {
            format = format.replace('%s', `¥ ${detail.discountTitleJson.price}`)
        }
        detail.discountTitleFormat = format
    }
    orderDetail.value = detail
}

const fetchRecommend = async () => {
    const list = await getRecommendProducts({
        productRecommend: 'HOME_PAGE',
        searchChannel: 'WXA',
        stockChannel: 'NORMAL',
    })
    recommendList.value = list || []
}

const goOrderList = () => uni.switchTab({ url: '/pages/order/index' })
const goHome = () => uni.switchTab({ url: '/pages/home/index' })
const goProductDetail = (item) =>
    uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${item.productCode}` })

const handleAdClick = () => {
    if (adUrl.value) {
        uni.navigateTo({ url: adUrl.value }).catch(() => { })
    }
}

const onRecommendScroll = (e) => {
    const { scrollLeft, scrollWidth } = e.detail
    const count = recommendList.value.length
    if (!count || !scrollWidth) return
    uni.createSelectorQuery()
        .select('.recommend-scroll')
        .boundingClientRect((rect) => {
            if (!rect || !rect.width) return
            const itemWidth = scrollWidth / count
            const center = scrollLeft + rect.width / 2
            indicatorAct.value = Math.max(0, Math.min(Math.floor(center / itemWidth), count - 1))
        })
        .exec()
}

onLoad(() => {
    const info = getStorage('payInfoData')
    if (info) {
        payInfoData.value = info
        fetchOrderDetail()
    }
    fetchRecommend()
})

onUnload(() => {
    removeStorage('payInfoData')
})

onBackPress((options) => {
    if (options.from === 'backbutton') return true
    return false
})
</script>

<style scoped>
.result-root {
    background-color: #f5f5f5;
}

/* ===== 付款结果卡片 ===== */
.payresult {
    position: relative;
    height: 986rpx;
    overflow: hidden;
}

.normal .payresult {
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/payresult-bgimg-normal.png');
}

.plus .payresult {
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/payresult-bgimg-plus.png');
}

.vip .payresult {
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/payresult-bgimg-vip.png');
}

.svip .payresult {
    background-image: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/payresult-bgimg-svip.png');
}

.divider {
    height: 24rpx;
    background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/payresult-divider.png') center;
    background-size: cover;
}

/* ===== 上半部分 ===== */
.payresult-top {
    height: 568rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.success-icon {
    width: 144rpx;
    height: 144rpx;
    margin-top: 120rpx;
    background-position: center;
    background-size: 100%;
}

.normal .success-icon {
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/paysuccess-normal.png');
}

.plus .success-icon {
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/paysuccess-plus.png');
}

.vip .success-icon {
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/paysuccess-vip.png');
}

.svip .success-icon {
    background-image: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/paysuccess-svip.png');
}

.success-title {
    margin-top: 16rpx;
    font-size: 36rpx;
    font-weight: 700;
    color: #111;
}

.plus .success-title,
.vip .success-title,
.svip .success-title {
    color: #fff;
}

.success-tip {
    display: flex;
    align-items: center;
    margin-top: 13rpx;
    font-size: 28rpx;
    font-weight: 500;
    color: #111;
}

.plus .success-tip,
.vip .success-tip,
.svip .success-tip {
    color: #fff;
}

.tip-tag {
    height: 32rpx;
    line-height: 32rpx;
    padding: 0 12rpx;
    margin-right: 8rpx;
    font-size: 20rpx;
    border: 1rpx solid currentColor;
    border-radius: 24rpx 12rpx 2rpx 24rpx;
}

.order-no {
    margin-top: 13rpx;
    font-size: 24rpx;
    color: #999;
}

/* ===== 下半部分 ===== */
.payresult-bottom {
    height: 394rpx;
    padding: 0 64rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.pay-amount {
    margin-top: 40rpx;
    font-size: 24rpx;
    color: #111;
}

.plus .pay-amount,
.vip .pay-amount,
.svip .pay-amount {
    color: #fff;
}

.pay-value {
    margin-left: 8rpx;
    font-size: 48rpx;
    font-weight: 600;
    color: #241dc2;
}

.plus .pay-value,
.vip .pay-value,
.svip .pay-value {
    color: #fff;
}

.privilege-bar {
    height: 92rpx;
    margin-top: 40rpx;
    padding: 0 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    font-weight: 500;
    color: #241dc2;
    background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/zhuanshuquanyi-bgimg.png') center;
    background-size: 100% 100%;
}

.vip .privilege-bar {
    color: #fff;
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/zhuanshuquanyi-bgimg-vip.png');
}

.svip .privilege-bar {
    color: #fff;
    background-image: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/paysuccess/zhuanshuquanyi-bgimg-svip.png');
}

.btn-box {
    width: 100%;
    display: flex;
    gap: 24rpx;
    margin-top: 40rpx;
}

.result-btn {
    flex: 1;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #241dc2;
    background: transparent;
    border: 2rpx solid #241dc2;
    border-radius: 64rpx;
    padding: 0;
}

.result-btn::after {
    border: none;
}

.plus .result-btn,
.vip .result-btn,
.svip .result-btn {
    color: #fff;
    border-color: #fff;
}

/* ===== 广告位 ===== */
.ad-image {
    width: calc(100% - 64rpx);
    margin: 32rpx 32rpx 0;
}

/* ===== 好酒推荐 ===== */
.recommend {
    margin: 36rpx;
    padding: 32rpx;
    border-radius: 12rpx;
    background: #fff;
}

.svip .recommend {
    background: #18192b;
}

.recommend-title {
    font-size: 28rpx;
    font-weight: 500;
    color: #111;
}

.svip .recommend-title {
    color: #c4cff6;
}

.recommend-scroll {
    margin-top: 16rpx;
    white-space: nowrap;
}

.recommend-item {
    display: inline-flex;
    width: 346rpx;
    height: 144rpx;
    padding: 16rpx;
    margin-right: 16rpx;
    border-radius: 8rpx;
    background: #f8f9fd;
}

.recommend-img {
    width: 112rpx;
    height: 112rpx;
    border-radius: 4rpx;
    flex-shrink: 0;
}

.recommend-info {
    margin-left: 4rpx;
    overflow: hidden;
}

.recommend-name {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #111;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}

.recommend-price-row {
    display: flex;
    align-items: baseline;
    margin-top: 28rpx;
}

.recommend-price {
    font-size: 24rpx;
    font-weight: 600;
    color: #241dc2;
}

.recommend-origin {
    margin-left: 4rpx;
    font-size: 20rpx;
    color: #757575;
    text-decoration: line-through;
}

.indicator {
    display: flex;
    justify-content: center;
    margin-top: 16rpx;
}

.indicator-dot {
    width: 8rpx;
    height: 8rpx;
    margin-right: 4rpx;
    border-radius: 4rpx;
    background: #999;
}

.indicator-dot--active {
    width: 20rpx;
    border-radius: 2rpx 6rpx 2rpx 2rpx;
    background: #241dc2;
}
</style>
