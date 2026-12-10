<template>
    <view class="flex-root">
        <custom-navbar title="电子钱包冻结明细" />
        <view class="tips" list-item>明细最多展示近六个月的，如需查看更长时间的记录联系客服</view>
        <scroll-view scroll-y type="list" class="page-scroll" :padding="[16, 16, 16, 16]" :show-scrollbar="false"
            @scrolltolower="onScrollToLower">

            <view v-if="!groupedList.length" class="empty-center">
                <empty-data first-line="暂无冻结记录" />
            </view>

            <template v-else>
                <view class="group" v-for="group in groupedList" :key="group.title" list-item>
                    <view class="title">{{ group.title }}</view>
                    <view class="card">
                        <view class="item" v-for="(item, idx) in group.data" :key="item.id || idx">
                            <view class="item-left">
                                <view class="item-title">
                                    <text class="type">{{ FROZEN_TYPE_DICT[item.frozenBalanceType] ||
                                        item.frozenBalanceType }}</text>
                                    <text class="unfrozen" v-if="item.unfrozen">(已解冻)</text>
                                </view>
                                <view class="item-time" v-if="item.frozenDateTime">冻结: {{ item.frozenDateTime }}</view>
                                <view class="item-time" v-if="item.unfrozenDateTime">解冻: {{ item.unfrozenDateTime }}
                                </view>
                            </view>
                            <view class="item-amount">{{ formatMoney(item.balance) }}元</view>
                        </view>
                    </view>
                </view>
                <view class="footer" list-item>{{ hasMore ? '- 下拉加载更多 -' : '- 没有更多了 -' }}</view>
            </template>
        </scroll-view>
    </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getWalletFrozens } from '@/api/wallet'
import { formatMoney } from '@/utils'

// ===== 常量 =====
const FROZEN_TYPE_DICT = { PRESENT: '充值赠送', CHARGE: '冻结金额' }

// ===== 状态 =====
const page = ref(0)
const pageSize = 10
const hasMore = ref(true)
const loading = ref(false)
const allItems = ref([])

// ===== 计算属性: 按月份分组 + 排序 =====
const groupedList = computed(() => {
    const nowDate = new Date()
    const nowYM = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`
    const map = new Map()
    allItems.value.forEach((item) => {
        // frozenDateTime 是 "YYYY-MM-DD HH:mm:ss", 取前 7 位即 YYYY-MM
        const ym = (item.frozenDateTime || '').slice(0, 7)
        if (!ym) return
        const title = ym === nowYM ? '最近一个月' : ym
        if (!map.has(title)) map.set(title, [])
        map.get(title).push(item)
    })
    return Array.from(map, ([title, data]) => ({ title, data }))
        .sort((a, b) => {
            if (a.title === '最近一个月') return -1
            if (b.title === '最近一个月') return 1
            return b.title.localeCompare(a.title)
        })
})

// ===== 数据加载 =====
const loadList = async () => {
    if (loading.value) return
    loading.value = true
    try {
        const ret = await getWalletFrozens({ page: page.value, pageSize })
        const items = ret?.content || []
        hasMore.value = ret?.hasNextPage ?? false
        allItems.value = page.value === 0 ? items : [...allItems.value, ...items]
    } catch (err) {
        console.error('[frozen]', err)
    } finally {
        loading.value = false
    }
}

// ===== 生命周期 =====
onShow(() => {
    page.value = 0
    hasMore.value = true
    allItems.value = []
    loadList()
})

const onScrollToLower = () => {
    if (hasMore.value && !loading.value) {
        page.value++
        loadList()
    }
}
</script>

<style scoped>
.tips {
    font-size: 24rpx;
    color: #ffb31c;
    text-align: center;
    background: #fffbed;
    border-radius: 8rpx;
    padding: 0 24rpx;
    height: 66rpx;
    line-height: 66rpx;
    margin-bottom: 24rpx;
}

.group {
    margin-bottom: 48rpx;
}

.title {
    font-size: 28rpx;
    font-weight: 500;
    color: #111;
}

.card {
    background: #fff;
    border-radius: 16rpx;
    margin-top: 24rpx;
    padding: 0 32rpx;
}

.item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx 0;
}

.item+.item {
    border-top: 2rpx solid #f5f5f5;
}

.item-left {
    flex: 1;
    margin-right: 24rpx;
}

.item-title {
    font-size: 30rpx;
    font-weight: 700;
    color: #111;
    line-height: 42rpx;
    margin-bottom: 16rpx;
}

.type {
    font-size: 30rpx;
    font-weight: 700;
    display: inline-block;
}

.unfrozen {
    font-size: 26rpx;
    font-weight: 500;
    display: inline-block;
    color: #ffd01c;
    padding-left: 20rpx;
}

.item-time {
    font-size: 26rpx;
    color: #999;
    line-height: 36rpx;
}

.item-time+.item-time {
    margin-top: 12rpx;
}

.item-amount {
    font-size: 28rpx;
    font-weight: 500;
    flex-shrink: 0;
}

.footer {
    text-align: center;
    margin-top: 32rpx;
    padding-bottom: 34px;
    font-size: 24rpx;
    color: #ccc;
}
</style>
