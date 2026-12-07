<template>
    <!-- 会员价胶囊 tag — 宽度按内容自适应, center 控制是否水平居中 -->
    <view v-if="showTag" class="member-price-wrapper" :class="{ 'member-price-wrapper--center': props.center }">
        <view class="member-price" :class="memberCssClass">
            <image class="member-image" lazy-load :lazy-load-margin="0" :src="tagSrc" mode="heightFix" />
            <text class="member-price-text num-font">
                <text class="price-symbol">￥</text><text>{{ finalPrice }}</text>
            </text>
        </view>
    </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'
import { formatMoney } from '@/utils'

const props = defineProps({
    item: { type: Object, required: true },
    /** 是否在父元素中水平居中 (默认 false, 靠左对齐) */
    center: { type: Boolean, default: false },
})

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// ====== 会员类型常量 ======
const TYPE = {
    NORMAL: 'NORMAL_MEMBER',
    PAID: 'PAID_MEMBER',
    VIP: 'VIP_MEMBER',
    FRANCHISEE: 'FRANCHISEE_MEMBER',
    SVIP: 'SVIP_MEMBER',
}

/** 当前用户会员类型 — 直接用后端值 */
const userVipType = computed(() => userStore.userInfo?.type || TYPE.NORMAL)

/** CSS 类名 — 控制胶囊背景色/文字色 (独立于 TYPE 常量) */
const memberCssClass = computed(() => {
    const t = userVipType.value
    if (t === TYPE.SVIP) return 'svip'
    if (t === TYPE.VIP || t === TYPE.FRANCHISEE) return 'vip'
    if (t === TYPE.PAID) return 'plus'
    return 'member'
})

// ====== 价格字段 (新项目接口实际字段名) ======
// plusFinalTPrice → plus 会员价, vipFinalTPrice → vip 会员价, svipFinalPrice → svip 会员价
const priceNormal = computed(() => props.item.normalFinalTPrice ?? 0)
const pricePlus = computed(() => props.item.plusFinalTPrice ?? 0)
const priceVip = computed(() => props.item.vipFinalTPrice ?? 0)
const priceSvip = computed(() => props.item.svipFinalPrice ?? 0)

/**
 * 是否显示 tag — 只有会员专属价 不等于 普通价才显示
 * 按当前用户会员类型取对应等级价格比较
 */
const showTag = computed(() => {
    const t = userVipType.value
    if ((t === TYPE.VIP || t === TYPE.FRANCHISEE) && priceVip.value !== priceNormal.value) return true
    if (t === TYPE.SVIP && priceSvip.value !== priceNormal.value) return true
    if (pricePlus.value !== priceNormal.value) return true   // plus 或无专属价兜底
    return false
})

/** tag 图片 — 按会员类型选 (旧项目 L45-56) */
const tagSrc = computed(() => {
    const t = userVipType.value
    if ((t === TYPE.VIP || t === TYPE.FRANCHISEE) && priceVip.value < priceNormal.value) {
        return `${imgPrefix}wxa4.0/other/tag-vip.png`
    }
    if (t === TYPE.SVIP && priceSvip.value < priceNormal.value) {
        return `${imgPrefix}wxa4.0/other/tag-svip.png`
    }
    return `${imgPrefix}wxa4.0/other/tag-plus.png`
})

/** 显示价格 — 按会员类型取对应字段, 统一用 formatMoney (去末尾 0 和小数点) */
const finalPrice = computed(() => {
    const t = userVipType.value
    const fen = t === TYPE.SVIP ? priceSvip.value
        : (t === TYPE.VIP || t === TYPE.FRANCHISEE) ? priceVip.value
            : pricePlus.value
    return formatMoney(fen)
})
</script>

<style scoped>
.member-price-wrapper {
    margin-top: 8rpx;
}

.member-price-wrapper--center {
    margin-top: 8rpx;
    text-align: center;
}

/* ====== 胶囊基础样式 ====== */
.member-price {
    display: inline-flex;
    align-items: center;
    border-radius: 16rpx;
    overflow: hidden;
    height: 32rpx;
    color: #4B2600;
    /* 默认橙底深棕字 */
    background-color: #FFD293;
}

.member-image {
    width: 80rpx;
    height: 32rpx;
    flex-shrink: 0;
}

.member-price-text {
    font-size: 22rpx;
    font-weight: 700;
    padding-right: 16rpx;
    height: 32rpx;
    line-height: 32rpx;
}

.price-symbol {
    font-size: 16rpx;
}

/* ====== 会员等级变体 ====== */
/* normal / plus: 默认色, 与基础样式一致, 不重复写 */

/* VIP: 深灰底 + 浅金字 */
.member-price.vip {
    color: #FFD293;
    background-color: #373944;
}

/* SVIP: 深蓝底 + 浅蓝字 */
.member-price.svip {
    color: #C4CFF6;
    background-color: #2A354F;
}
</style>
