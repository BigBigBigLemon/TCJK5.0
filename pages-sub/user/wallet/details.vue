<template>
    <view class="flex-root">
        <custom-navbar title="消费明细" />
        <scroll-view scroll-y type="list" class="page-scroll" :padding="[16, 16, 16, 16]" :show-scrollbar="false"
            @scrolltolower="onScrollToLower">
            <!-- 空态 -->
            <view v-if="!groupedList.length" class="empty-center">
                <empty-data first-line="暂无明细记录" />
            </view>

            <template v-else>
                <view class="group" v-for="group in groupedList" :key="group.title" list-item>
                    <view class="title">{{ group.title }}</view>
                    <view class="card">
                        <view class="item" v-for="(item, idx) in group.data" :key="item.id || idx">
                            <view class="item-left">
                                <view class="item-title">{{ item.consumeRemark }}</view>
                                <view class="item-time">{{ formatTime(item.consumeTimestamp) }}</view>
                            </view>
                            <view class="item-amount" :class="{ 'is-income': item.consumeAmount < 0 }">
                                {{ item.consumeAmount > 0 ? '+' : '' }}{{ formatMoney(item.consumeAmount) }}元
                            </view>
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
import { getConsumeDetail } from '@/api/wallet'
import { formatMoney } from '@/utils'

// ===== 工具函数 =====
const pad = (n) => String(n).padStart(2, '0')

const formatTime = (ts) => {
    if (!ts) return ''
    const d = new Date(ts)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// ===== 状态 =====
const page = ref(0)
const pageSize = 10
const hasMore = ref(true)
const loading = ref(false)
const allItems = ref([])

// ===== 计算属性: 按月份分组 + 排序 =====
const groupedList = computed(() => {
    const nowYM = (() => {
        const d = new Date()
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
    })()
    const map = new Map()
    allItems.value.forEach((item) => {
        const d = new Date(item.consumeTimestamp)
        const ym = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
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
        const ret = await getConsumeDetail({ page: page.value, pageSize })
        const items = ret?.items || []
        hasMore.value = ret?.hasNextPage ?? false
        allItems.value = page.value === 0 ? items : [...allItems.value, ...items]
    } catch (err) {
        console.error('[detail]', err)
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
.root {
    background: #f5f5f5;
    box-sizing: border-box;
    padding: 32rpx 32rpx 64rpx;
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
    font-size: 28rpx;
    font-weight: 500;
    color: #111;
    line-height: 42rpx;
}

.item-time {
    font-size: 24rpx;
    color: #999;
    line-height: 36rpx;
    margin-top: 8rpx;
}

.item-amount {
    font-size: 28rpx;
    font-weight: 500;
    color: #ff581b;
    flex-shrink: 0;
}

.item-amount.is-income {
    color: #241dc2;
}

.footer {
    text-align: center;
    margin-top: 32rpx;
    padding-bottom: 34px;
    font-size: 24rpx;
    color: #ccc;
}
</style>
