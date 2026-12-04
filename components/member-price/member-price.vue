<template>
    <!-- 会员价胶囊 tag -->
    <view class="memberPrice" :class="memberCssClass" v-if="showTag">
        <image lazy-load :lazy-load-margin="0" :src="tagSrc" mode="widthFix" />
        <view class="price nf600">
            <text>￥</text>{{ finalPrice }}
        </view>
    </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'

const props = defineProps({
    item: { type: Object, required: true },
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

// ====== 字段兼容层 ======
// 旧项目后端按等级分别返回 vipFinalTPrice / svipFinalTPrice / plusFinalTPrice
// 新项目可能简化成单一 vipPrice 字段 — 两套都兼容
const getField = (names) => {
    for (const name of names) {
        if (props.item[name] !== undefined && props.item[name] !== null) {
            return props.item[name]
        }
    }
    return undefined
}

const priceNormal = computed(() => props.item.normalFinalTPrice ?? 0)
const priceVip = computed(() => getField(['vipFinalTPrice', 'vipPrice']) ?? 0)
const priceSvip = computed(() => getField(['svipFinalTPrice']) ?? 0)
const pricePlus = computed(() => getField(['plusFinalTPrice', 'vipPrice']) ?? 0)

/**
 * 是否显示 tag — 只有会员专属价 < 普通价才显示
 * 按当前用户会员类型取对应等级价格比较
 */
const showTag = computed(() => {
    const t = userVipType.value
    if ((t === TYPE.VIP || t === TYPE.FRANCHISEE) && priceVip.value < priceNormal.value) return true
    if (t === TYPE.SVIP && priceSvip.value < priceNormal.value) return true
    if (pricePlus.value < priceNormal.value) return true   // plus 或无专属价兜底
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

/** 显示价格 — 按会员类型取对应字段, 转元保留 2 位 (旧项目 L57-68) */
const finalPrice = computed(() => {
    const t = userVipType.value
    const fen = t === TYPE.SVIP ? priceSvip.value
        : (t === TYPE.VIP || t === TYPE.FRANCHISEE) ? priceVip.value
            : pricePlus.value
    return (fen / 100).toFixed(2)
})
</script>

<style scoped>
/* ====== 胶囊基础样式 (旧项目 L74-96) ====== */
.memberPrice {
    display: flex;
    align-items: center;
    border-radius: 16rpx;
    overflow: hidden;
    height: 32rpx;
    color: #4B2600;
    /* 默认橙底深棕字 */
    background-color: #FFD293;
}

.memberPrice image {
    width: 80rpx;
    height: 32rpx;
}

.memberPrice .price {
    font-size: 20rpx;
    font-weight: 700;
    padding-right: 16rpx;
    height: 32rpx;
    line-height: 32rpx;
}

/* text 子元素颜色 (与胶囊背景同色) */
.memberPrice .price text {
    color: inherit;
}

/* ====== 会员等级变体 ====== */
/* normal / plus: 默认色, 与基础样式一致, 不重复写 */

/* VIP: 深灰底 + 浅金字 (旧项目 L123-129) */
.memberPrice.vip {
    color: #FFD293;
    background-color: #373944;
}

/* SVIP: 深蓝底 + 浅蓝字 (旧项目 L131-137) */
.memberPrice.svip {
    color: #C4CFF6;
    background-color: #2A354F;
}
</style>
