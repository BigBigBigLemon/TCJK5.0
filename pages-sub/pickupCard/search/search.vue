<template>
  <view class="flex-root">
    <!-- 顶部搜索栏 (用自定义 navbar 替代, 搜索框放 flex 流里) -->
    <custom-navbar title="搜索商品" />
    <view class="search-bar">
      <input class="search-input" v-model="keyword" placeholder="试试搜索" confirm-type="search" @confirm="doSearch" />
      <text v-if="keyword" class="search-cancel" @click="clearKeyword">搜索</text>
      <text v-else class="search-cancel" @click="goBack">取消</text>
    </view>

    <scroll-view scroll-y type="list" class="page-scroll" @scrolltolower="onLoadMore">
      <view v-if="productList.length" class="goods-list">
        <view class="goods-item" v-for="product in productList" :key="product.productCode"
          @click="goToDetail(product)" list-item>
          <image class="goods-img"
            :src="imgPrefix + (product.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
          <view class="goods-info">
            <text class="goods-name">{{ product.name }}</text>
            <view class="promotion-tag" v-if="product.productPromotionTag?.length">
              <text v-for="(tag, idx) in product.productPromotionTag.slice(0, 3)" :key="idx">{{ tag }}</text>
            </view>
            <view class="price-row">
              <text class="price-main">¥{{ formatMoney(product.normalFinalTPrice) }}</text>
              <text class="price-origin" v-if="product.showMarketPrice">¥{{ formatMoney(product.normalFinalPrice) }}</text>
              <text class="price-plus" v-if="product.showPlusFinalTPrice || !userStore.isLogin">
                Plus ¥{{ formatMoney(product.plusFinalTPrice) }}
              </text>
              <text class="price-vip" v-if="product.showVipFinalTPrice">VIP ¥{{ formatMoney(product.vipFinalTPrice) }}</text>
            </view>
          </view>
        </view>
        <view class="list-footer">
          {{ hasMore ? '上拉加载更多' : '— 没有更多了 —' }}
        </view>
      </view>
      <view v-else class="empty-center">
        <empty-data first-line="没有找到相关商品" />
      </view>
    </scroll-view>

    <!-- 购物车结算栏 -->
    <dialog-cart
      delivery-mode="pickup"
      cart-model="PICKUP_CARD"
      :common-params="searchCommonParams"
      @checkout="() => navigate.to('/pages-sub/pickupCard/confirmOrder/index')"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { searchPickupPage } from '@/api/pickup'
import { formatMoney, formatProductPrice, navigate } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

const keyword = ref('')
const cardType = ref('LUXURY_GOODS_CARD')
const productList = ref([])
const page = ref(1)
const pageSize = 20
const hasMore = ref(true)
const loading = ref(false)

const searchCommonParams = {
  cartModel: 'PICKUP_CARD',
  channel: 'WXA',
  memberId: userStore.memberId,
}

const doSearch = async () => {
  if (!keyword.value.trim()) return
  page.value = 1
  hasMore.value = true
  productList.value = []
  await loadMoreList()
}

const loadMoreList = async () => {
  if (loading.value || !hasMore.value) return
  loading.value = true
  try {
    const params = {
      page: page.value,
      pageSize,
      cardType: cardType.value,
      source: keyword.value.trim(),
      cartModel: 'PICKUP_CARD',
      channel: 'WXA',
    }
    if (userStore.isLogin) params.memberId = userStore.memberId

    const data = await searchPickupPage(params)
    const items = data?.content || []
    const vipType = userStore.userInfo?.type
    items.forEach((p) => formatProductPrice(p, vipType, userStore.userInfo || {}))

    productList.value = page.value === 1 ? items : [...productList.value, ...items]
    hasMore.value = data?.hasNextPage ?? false
    page.value++
  } catch (err) {
    console.error('[pickupCard/search]', err)
  } finally {
    loading.value = false
  }
}

const onLoadMore = () => loadMoreList()
const clearKeyword = () => { keyword.value = ''; productList.value = [] }
const goBack = () => uni.navigateBack()

const goToDetail = (product) => {
  uni.navigateTo({
    url: `/pages-sub/pickupCard/goodsDetail/index?productCode=${product.productCode}&cardType=${cardType.value}`,
  })
}

onLoad((options) => {
  if (options?.cardType) cardType.value = options.cardType
})
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #fff;
  gap: 16rpx;
}

.search-input {
  flex: 1;
  height: 64rpx;
  background: #f5f5f5;
  border-radius: 32rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
}

.search-cancel {
  font-size: 28rpx;
  color: #241DC2;
  flex-shrink: 0;
}

.goods-list {
  padding: 16rpx 24rpx;
}

.goods-item {
  display: flex;
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 16rpx;
  gap: 20rpx;
}

.goods-img {
  width: 180rpx;
  height: 180rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.goods-name {
  font-size: 28rpx;
  color: #111;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.promotion-tag {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 8rpx;
}

.promotion-tag text {
  font-size: 22rpx;
  color: #ff581b;
  background: #fff0eb;
  padding: 2rpx 10rpx;
  border-radius: 4rpx;
}

.price-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 12rpx;
  align-items: baseline;
}

.price-main {
  font-size: 32rpx;
  font-weight: 700;
  color: #ff581b;
}

.price-origin {
  font-size: 22rpx;
  color: #999;
  text-decoration: line-through;
}

.price-plus { color: #241DC2; font-size: 22rpx; }
.price-vip { color: #ffd01c; font-size: 22rpx; }

.list-footer {
  text-align: center;
  padding: 32rpx 0 60rpx;
  font-size: 24rpx;
  color: #999;
}
</style>
