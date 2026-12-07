<template>
  <!-- Search: 商品搜索页 -->
  <view class="flex-root">
    <custom-navbar title="搜索" :show-back="true" />

    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input-box">
        <uni-icons type="search" color="#111" size="18" />
        <input class="search-input text-base text-color-tertiary" v-model="keyword" placeholder="试试搜索 送礼推荐"
          placeholder-style="color:#999" confirm-type="search" @input="onInputKeyword" @focus="onFocusInput"
          @confirm="doSearch()" />
        <uni-icons v-if="keyword" type="clear" color="#999" size="14" @click="clearKeyword" />
      </view>
      <text v-if="showCancel" class="search-cancel" @click="onCancel">取消</text>
    </view>

    <!-- 筛选条: 品类 + 排序 (固定头部, 不参与滚动, 搜索后才显示) -->
    <view v-if="hasSearched" class="search-filter">
      <view class="filter-bar">
        <view class="filter-trigger" :class="{ active: filterType === 'category' }" @click="togglePanel('category')">
          <text class="filter-trigger-text">{{ currentCategoryName }}</text>
          <uni-icons type="arrowdown" :size="12" :color="filterType === 'category' ? '#241DC2' : '#757575'" />
        </view>
        <view class="filter-trigger" :class="{ active: filterType === 'sort' }" @click="togglePanel('sort')">
          <text class="filter-trigger-text">{{ currentSortName }}</text>
          <uni-icons type="arrowdown" :size="12" :color="filterType === 'sort' ? '#241DC2' : '#757575'" />
        </view>
      </view>
      <view v-if="filterType" class="filter-overlay" @click="closePanel">
        <view class="filter-panel" @click.stop>
          <scroll-view scroll-y class="filter-scroll">
            <view class="filter-option"
              v-for="item in filterType === 'category' ? categories : SORT_OPTIONS"
              :key="item.id"
              :class="{ active: filterType === 'category' ? filter.categoryId === item.id : filter.sort === item.id }"
              @click="selectFilterItem(item)">
              {{ item.name }}
            </view>
          </scroll-view>
        </view>
      </view>
    </view>

    <scroll-view scroll-y type="list" class="page-scroll" :show-scrollbar="false">
      <!-- 输入时: 实时建议词 (最高优先级, 盖过搜索历史和搜索结果) -->
      <view v-if="showSuggest && keyword" class="suggest-list">
        <text v-for="(item, i) in suggestList" :key="i" class="suggest-item" @click="doSearch(item)">{{ item
        }}</text>
      </view>

      <!-- 未搜索时: 搜索历史 + 热门 -->
      <template v-else-if="!hasSearched">
        <view class="search-section">
          <view class="search-section-head">
            <text class="search-section-title">搜索历史</text>
            <text class="search-section-clear" @click="clearHistory">清空历史</text>
          </view>
          <view class="tag-list" v-if="historyKeywords.length">
            <text v-for="k in historyKeywords" :key="k" class="tag-item" @click="doSearch(k)">{{ k }}</text>
          </view>
        </view>
        <view v-if="hotKeywords.length" class="search-section">
          <view class="search-section-head">
            <text class="search-section-title">热门搜索</text>
          </view>
          <view class="tag-list">
            <text v-for="k in hotKeywords" :key="k" class="tag-item" @click="doSearch(k)">{{ k
            }}</text>
          </view>
        </view>
      </template>

      <!-- 搜索结果 -->
      <template v-else>        <!-- 商品列表 -->
        <view v-if="productList.length" class="goods-list">
          <goods-item v-for="item in productList" :key="item.productCode" :item="item"
            @click="toDetail" @add-cart="handleAddCart" />
        </view>

        <!-- 空态 -->
        <view v-else-if="!loading" class="empty-state">
          <uni-icons type="search" color="#ddd" size="64" />
          <text class="empty-text">没有找到相关商品</text>
          <text class="empty-tip">您可以重新搜索</text>
        </view>

        <!-- 加载中 / 到底 -->
        <view class="list-footer" v-if="productList.length">
          <text v-if="loading" class="list-footer-text">加载中...</text>
          <text v-else-if="isEnd" class="list-footer-text">- 已经到底了 -</text>
        </view>
      </template>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { useAppStore } from '@/store/app'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { getSuggestKeyword, searchProduct } from '@/api/product'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const appStore = useAppStore()
const addressStore = useAddressStore()
const depotStore = useDepotStore()

// ====== 常量 ======
const HISTORY_KEY = 'search_history'
const PAGE_SIZE = 20
const SORT_OPTIONS = [
  { name: '匹配度排序', id: 'DEFAULT_SORT' },
  { name: '销量排序', id: 'SALES_VOLUME_DESC' },
  { name: '价格从高到低', id: 'SALE_PRICE_DESC' },
  { name: '价格从低到高', id: 'SALE_PRICE_ASC' },
]

// ====== 搜索栏状态 ======
const keyword = ref('')
const showCancel = computed(() => keyword.value.length > 0)
const showSuggest = ref(false)          // 是否展示实时建议词
const hasSearched = ref(false)           // 是否已提交过搜索

// ====== 搜索结果状态 ======
const productList = ref([])
const suggestList = ref([])
const loading = ref(false)
const isEnd = ref(false)
const currentPage = ref(0)

// ====== 筛选 ======
const filter = ref({
  categoryId: '',
  sort: 'DEFAULT_SORT',
})
const filterType = ref('')   // '' | 'category' | 'sort'

const togglePanel = (type) => {
  filterType.value = filterType.value === type ? '' : type
}
const closePanel = () => { filterType.value = '' }

const selectFilterItem = (item) => {
  if (filterType.value === 'category') {
    // 再点一次同一品类 → 清空 (回到全部)
    filter.value.categoryId = filter.value.categoryId === item.id ? '' : item.id
  } else {
    filter.value.sort = item.id
  }
  closePanel()
  fetchProductList(false)
}

const currentCategoryName = computed(() => {
  if (!filter.value.categoryId) return '全部品类'
  return categories.value.find(c => c.id === filter.value.categoryId)?.name || '全部品类'
})
const currentSortName = computed(() => {
  return SORT_OPTIONS.find(s => s.id === filter.value.sort)?.name || '匹配度排序'
})

// ====== 初始化数据 (从 appStore 取, /init/app 统一在门店信息就绪后 / depotCode 变更后触发) ======
const appInitData = computed(() => appStore.initData || { categories: [] })
const hotKeywords = computed(() => {
  const raw = appStore.hotKeywords || ''
  if (!raw) return []
  return raw.split(/\s+/).filter(Boolean)
})
// 品类列表前插 "全部品类" — 页面本地加工, 不改 appStore 原始数据
const categories = computed(() => {
  const list = appInitData.value.categories || []
  if (!list.length) return []
  if (list[0]?.id === '') return list  // 已处理过
  return [{ id: '', name: '全部品类' }, ...list]
})

// ====== 历史关键词 (从 Storage 读) ======
const historyKeywords = ref([])

// ====== 公共参数 ======
const commonParams = computed(() => ({
  depotCode: depotStore.recommendDepot?.depotCode,
  lat: addressStore.currentAddress?.loginLat || depotStore.recommendDepot?.depotLatitude,
  lon: addressStore.currentAddress?.loginLon || depotStore.recommendDepot?.depotLongitude,
}))

// ====== 防抖输入搜索建议 ======
let suggestTimer = null
const onInputKeyword = () => {
  if (!keyword.value.trim()) {
    showSuggest.value = false
    suggestList.value = []
    return
  }
  showSuggest.value = true
  clearTimeout(suggestTimer)
  suggestTimer = setTimeout(async () => {
    try {
      const res = await getSuggestKeyword({
        source: keyword.value,
        searchChannel: 'WXA',
        stockChannel: 'NORMAL',
      }, { commonParams: commonParams.value })
      suggestList.value = res || []
    } catch (_) {
      // 静默失败
    }
  }, 300)
}

const onFocusInput = () => {
  if (keyword.value.trim()) showSuggest.value = true
}

const clearKeyword = () => {
  keyword.value = ''
  showSuggest.value = false
  suggestList.value = []
  // 已搜索过 → 回到未搜索状态 (显示历史+热门)
  if (hasSearched.value) {
    hasSearched.value = false
    productList.value = []
  }
}

const onCancel = () => {
  clearKeyword()
  filter.value = { categoryId: '', sort: 'DEFAULT_SORT' }
}

const doSearch = (kw) => {
  const trimmed = (kw || keyword.value).trim()
  if (!trimmed) return
  keyword.value = trimmed
  showSuggest.value = false
  saveHistory(trimmed)
  fetchProductList(false)
}

// ====== 历史关键词 ======
const loadHistory = () => {
  try {
    const list = uni.getStorageSync(HISTORY_KEY)
    historyKeywords.value = Array.isArray(list) ? list : []
  } catch (_) { historyKeywords.value = [] }
}

const saveHistory = (kw) => {
  const list = [kw, ...historyKeywords.value.filter(k => k !== kw)].slice(0, 10)
  historyKeywords.value = list
  try { uni.setStorageSync(HISTORY_KEY, list) } catch (_) { /* ignore */ }
}

const clearHistory = () => {
  historyKeywords.value = []
  try { uni.removeStorageSync(HISTORY_KEY) } catch (_) { /* ignore */ }
}

// ====== 商品列表 ======
const fetchProductList = async (isLoadMore) => {
  if (!isLoadMore) hasSearched.value = true
  loading.value = true

  try {
    const res = await searchProduct({
      appChannel: 'WXA',
      searchChannel: 'WXA',
      stockChannel: 'NORMAL',
      keyword: keyword.value,
      categoryId: filter.value.categoryId || undefined,
      sort: filter.value.sort || undefined,
      page: isLoadMore ? currentPage.value + 1 : 0,
      pageSize: PAGE_SIZE,
    }, { commonParams: commonParams.value })

    // 旧项目里 formatProductPrice + specialQuantityLogic 已由后端处理价格字段 (plusFinalTPrice / vipFinalTPrice / svipFinalPrice / showMarketPrice 等)
    // 新项目接口直接返回带 show* 标记的商品数据, 无需再前端二次加工

    if (isLoadMore) {
      productList.value = [...productList.value, ...(res.content || [])]
    } else {
      productList.value = res.content || []
    }
    currentPage.value = res.currentPage || 0
    isEnd.value = currentPage.value >= (res.totalPage ?? 0) - 1
  } catch (_) {
    if (!isLoadMore) productList.value = []
  } finally {
    loading.value = false
  }
}

// ====== 加载更多 ======
onReachBottom(() => {
  if (!hasSearched.value || loading.value || isEnd.value) return
  fetchProductList(true)
})

// ====== 导航 ======
const toDetail = (productCode) => {
  uni.navigateTo({ url: `/pages-sub/product/detail?productCode=${productCode}` })
}

// ====== 加购 ======
const handleAddCart = (item) => {
  // TODO: 接购物车/SKU 选择弹窗, 先占位
  uni.showToast({ title: `加购 ${item.name}`, icon: 'none' })
}

// ====== 初始化 ======
onLoad(() => {
  appStore.fetchInit()
  appStore.fetchInitByLocation()
  loadHistory()
})
</script>

<style scoped>
.flex-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.page-scroll {
  flex: 1;
  width: 100%;
  overflow: auto;
}

/* ====== 搜索栏 ====== */
.search-bar {
  display: flex;
  align-items: center;
  padding: 12rpx 20rpx;
  background-color: #fff;
}

.search-input-box {
  flex: 1;
  display: flex;
  align-items: center;
  height: 60rpx;
  padding: 0 16rpx;
  border-radius: 32rpx;
  border: 2rpx solid #111;
}

.search-input {
  flex: 1;
  margin-left: 12rpx;
  height: 60rpx;
}

.search-cancel {
  margin-left: 24rpx;
  font-size: 24rpx;
  color: #999;
  flex-shrink: 0;
}

/* ====== 板块标题 ====== */
.search-section {
  padding: 24rpx 32rpx;
  background-color: #fff;
}

.search-section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.search-section-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111;
}

.search-section-clear {
  font-size: 24rpx;
  color: #999;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.tag-item {
  padding: 8rpx 24rpx;
  font-size: 24rpx;
  color: #111;
  background-color: #f5f5f5;
  border-radius: 40rpx;
}

/* ====== 实时建议词 ====== */
.suggest-list {
  background-color: #fff;
  margin: 16rpx 32rpx 0 32rpx;
}

.suggest-item {
  display: block;
  padding: 18rpx 0;
  font-size: 24rpx;
  color: #111;
  border-bottom: 1rpx solid #f0f0f0;
}

.suggest-item:last-child {
  border-bottom: none;
}

/* ====== 筛选条 ====== */
.search-filter {
  position: relative;
  background-color: #fff;
}

.filter-bar {
  display: flex;
  gap: 16rpx;
  padding: 16rpx 32rpx;
}

.filter-trigger {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 60rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
}

.filter-trigger.active {
  background-color: #EFF4FE;
}

.filter-trigger-text {
  font-size: 26rpx;
  color: #757575;
}

.filter-trigger.active .filter-trigger-text {
  color: #241DC2;
  font-weight: 600;
}

.filter-overlay {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 10;
  background-color: rgba(0, 0, 0, 0.4);
}

.filter-panel {
  background-color: #fff;
  border-radius: 0 0 24rpx 24rpx;
  padding: 24rpx 32rpx;
}

.filter-scroll {
  max-height: 600rpx;
}

.filter-option {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  margin-bottom: 12rpx;
  padding: 0 24rpx;
  font-size: 26rpx;
  color: #757575;
  background-color: #f6f6f6;
  border-radius: 8rpx;
}

.filter-option.active {
  color: #241DC2;
  font-weight: 600;
  background-color: #EFF4FE;
}

/* ====== 商品列表 ====== */
.goods-list {
  padding: 16rpx 32rpx 48rpx;
}

/* ====== 空态 / 底部 ====== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}

.empty-text {
  margin-top: 24rpx;
  font-size: 28rpx;
  color: #666;
}

.empty-tip {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999;
}

.list-footer {
  padding: 32rpx 0 120rpx;
  text-align: center;
}

.list-footer-text {
  font-size: 24rpx;
  color: #999;
}
</style>
