<template>
  <view class="flex-root">
    <custom-navbar title="商品提货卡记录" />
    <scroll-view scroll-y type="list" class="page-scroll" @scrolltolower="onLoadMore">

      <!-- 订单列表 -->
      <view v-if="orderList.length" class="order-list">
        <view class="order-card" v-for="item in orderList" :key="item.pickupCardOrderCode"
          @click="goToDetail(item.pickupCardOrderCode)" list-item>

          <view class="card-header">
            <text class="store-name">同城酒库 {{ item.shortName || '门店' }} 为您服务</text>
            <view class="status-tag" :class="statusClass(item.orderStatus)">
              <text v-if="item.orderStatus === 'PAY_IN'">{{ item.countdownStr }}</text>
              <text>{{ item.orderStatusStr }}</text>
            </view>
          </view>

          <text class="order-code">交易单号：{{ item.pickupCardOrderCode }}</text>

          <view class="goods-images" v-if="item.item?.length">
            <image v-for="img in item.item" :key="img.index || img.logo"
              class="goods-thumb"
              :src="imgPrefix + (img.logo || 'wxa4.0/other/goods-default.png')"
              mode="aspectFill" />
          </view>

          <view class="card-footer">
            <text class="denomination">卡面值 ¥{{ formatMoney(item.payableAmount) }}</text>
            <view class="card-actions" v-if="item.appButtons?.length">
              <view class="action-btn" v-for="btn in item.appButtons" :key="btn.action"
                @click.stop="handleAction(btn.action, item)"
                :class="{ primary: btn.action === 'confirm' }">
                {{ btn.title }}
              </view>
            </view>
          </view>
        </view>

        <view class="list-footer">
          {{ hasMore ? '上拉加载更多' : '— 没有更多了 —' }}
        </view>
      </view>

      <view v-else class="empty-center">
        <empty-data first-line="暂无商品提货卡订单" />
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getPickupCardOrders, cancelPickupOrder } from '@/api/pickup'
import { formatMoney } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

const orderList = ref([])
const page = ref(0)
const size = 10
const hasMore = ref(true)
const loading = ref(false)

const loadList = async (reset = false) => {
  if (loading.value) return
  if (reset) { page.value = 0; hasMore.value = true; orderList.value = [] }
  if (!hasMore.value && !reset) return
  loading.value = true
  try {
    const data = await getPickupCardOrders({ page: page.value, size })
    const items = data?.content || data || []
    orderList.value = page.value === 0 ? items : [...orderList.value, ...items]
    hasMore.value = data?.hasNextPage ?? false
    page.value++
  } catch (err) {
    console.error('[pickupCard/list]', err)
  } finally {
    loading.value = false
  }
}

const onLoadMore = () => loadList()

const goToDetail = (code) => {
  uni.navigateTo({
    url: `/pages-sub/pickupCard/pickupCardRecord/pickupCardDetail?pickupCardOrderCode=${code}`,
  })
}

const handleAction = async (action, item) => {
  if (action === 'confirm') {
    // TODO: 确认提货 / 核销 → 后续根据后端接口补
    console.warn('[pickupCard] TODO: confirm pickup', item.pickupCardOrderCode)
  } else if (action === 'cancel') {
    const res = await new Promise((resolve) =>
      uni.showModal({ title: '提示', content: '确定取消此订单？', success: resolve })
    )
    if (res.confirm) {
      try {
        await cancelPickupOrder({ pickupCardOrderCode: item.pickupCardOrderCode })
        uni.showToast({ title: '已取消' })
        loadList(true)
      } catch (_) {}
    }
  }
}

const statusClass = (status) => {
  if (status === 'PAY_IN') return 'orange'
  if (['WAIT_CARD', 'WAIT_PAY', 'PAY_SUCCESS'].includes(status)) return 'blue'
  return ''
}

onShow(() => loadList(true))
</script>

<style scoped>
.order-list {
  padding: 24rpx;
}

.order-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.store-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #111;
  flex: 1;
}

.status-tag {
  font-size: 24rpx;
}

.status-tag.orange { color: #ff9500; }
.status-tag.blue { color: #241DC2; }

.order-code {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 16rpx;
}

.goods-images {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
  margin-bottom: 20rpx;
}

.goods-thumb {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f5f5f5;
}

.denomination {
  font-size: 26rpx;
  color: #333;
}

.card-actions {
  display: flex;
  gap: 16rpx;
}

.action-btn {
  font-size: 24rpx;
  color: #666;
  border: 1rpx solid #ddd;
  padding: 6rpx 20rpx;
  border-radius: 24rpx;
}

.action-btn.primary {
  color: #fff;
  background: #241DC2;
  border-color: #241DC2;
}

.list-footer {
  text-align: center;
  padding: 32rpx 0 60rpx;
  font-size: 24rpx;
  color: #999;
}
</style>
