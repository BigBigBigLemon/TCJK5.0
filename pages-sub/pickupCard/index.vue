<template>
  <view class="flex-root card-root">
    <custom-navbar title="" :bgColor="`transparent`" :needPlaceholder="false" />
    <scroll-view scroll-y type="list" class="page-scroll">

      <!-- 顶部 banner + 规则说明入口 -->
      <view class="banner-wrap">
        <image class="banner-img"
          :src="`${imgPrefix}wxa4.0/pickupCard/goods-card-blue.png`" mode="widthFix" />
        <view class="banner-click" @click="showRule = true"></view>
      </view>

      <!-- Tab 切换: 茅台卡 ↔ 名品卡 -->
      <view class="tab-wrap">
        <view class="tab-toggle" @click="toggleTab">
          <image class="tab-icon"
            :src="activeTab === 'moutai'
              ? `${imgPrefix}wxa4.0/pickupCard/toogle-moutai-blue.png`
              : `${imgPrefix}wxa4.0/pickupCard/toogle-goods-blue.png`"
            mode="aspectFit" />
        </view>
      </view>

      <!-- 商品网格 -->
      <view class="goods-wrap">
        <view class="goods-grid" v-if="currentGoodsList.length">
          <view class="goods-card" v-for="item in currentGoodsList" :key="item.productCode || item.id"
            @click="goToGoodsDetail(item)" list-item>
            <view class="goods-imgbox">
              <image class="goods-img"
                :src="imgPrefix + (item.logo || 'wxaNew/tcjk_1.png')" mode="aspectFill" />
            </view>
            <view class="goods-body">
              <text class="goods-name">{{ item.name }}</text>
              <view class="promotion-tag" v-if="item.productPromotionTag?.length">
                <text v-for="(tag, idx) in item.productPromotionTag.slice(0, 3)" :key="idx">{{ tag }}</text>
              </view>
              <view class="price-row">
                <text class="price-main">¥{{ formatMoney(item.normalFinalTPrice) }}</text>
                <text class="price-origin" v-if="item.showMarketPrice">¥{{ formatMoney(item.normalFinalPrice) }}</text>
                <!-- TODO: 加购按钮 (DialogSku 缺失时占位) -->
                <view class="add-btn" @click.stop="onAddCart(item)" v-if="item.amount">
                  <text>{{ item.amount }}</text>
                </view>
              </view>
              <!-- 多档会员价 -->
              <view class="discount-row" v-if="item.showPlusFinalTPrice || !userStore.isLogin
                || item.showVipFinalTPrice || item.showSvipFinalTPrice">
                <text v-if="item.showPlusFinalTPrice || !userStore.isLogin" class="price-plus">
                  Plus ¥{{ formatMoney(item.plusFinalTPrice) }}
                </text>
                <text v-if="item.showVipFinalTPrice" class="price-vip">
                  VIP ¥{{ formatMoney(item.vipFinalTPrice) }}
                </text>
                <text v-if="item.showSvipFinalTPrice" class="price-svip">
                  SVIP ¥{{ formatMoney(item.svipFinalTPrice) }}
                </text>
              </view>
            </view>
          </view>
        </view>
        <view v-else class="empty-center">
          <empty-data first-line="暂无商品" />
        </view>
      </view>

      <!-- 分页 footer -->
      <view class="list-footer" v-if="currentGoodsList.length">
        {{ currentPageState.hasMore ? '上拉加载更多' : '— 没有更多了 —' }}
      </view>

      <!-- 底部装饰 logo -->
      <view class="bottom-logo">
        <image :src="`${imgPrefix}wxa4.0/pickupCard/bottom-logo-blue.png`" mode="aspectFit" />
      </view>
    </scroll-view>

    <!-- 购物车结算栏 -->
    <dialog-cart
      delivery-mode="pickup"
      cart-model="PICKUP_CARD"
      :common-params="commonParams"
      @checkout="() => navigate.to('/pages-sub/pickupCard/confirmOrder/index')"
    />

    <!-- 规则说明弹窗 -->
    <dialog-public :show="showRule" title="商品提货卡规则说明" @close="showRule = false">
      <view class="rule-text">
        <text class="rule-para">同城酒库商品提货卡是指可添加指定范围内商品到卡片中，用户购买后凭卡可在同城酒库门店进行卡内添加商品的实物兑换提货；有关说明如下：</text>
        <text class="rule-para">1. 商品提货卡是指定商品的提货卡，卡片分为茅台提货卡和名品提货卡，茅台提货卡只能添加指定范围内的茅台系列商品，名品提货卡可以添加指定范围内的任何商品。</text>
        <text class="rule-para">2. 商品提货卡仅在同城酒库出售，此卡不退不换、不记名、不挂失、不提现、遗失不补。</text>
        <text class="rule-para">3. 商品提货卡凭卡背面提货码一次性提货使用，在未提货前切勿将涂层刮开，若造成损失自行承担后果。购卡后7日内，可凭有效支付凭证，持卡前往原销售门店申请无理由退卡。7日后不支持退卡。</text>
        <text class="rule-para">4. 有效期自购买之日起12个月，逾期未提货且对应商品停售的，同城酒库将提供同等价值的替代品。卡面查询码可同步查询本卡购买时间及对应商品信息。</text>
        <text class="rule-para">5. 线上购卡后需到门店自取卡片，您的购卡记录可登录"同城酒库"小程序，在【我的-商品提货卡记录】中查看。</text>
        <text class="rule-para">6. 同城酒库全门店通存通兑，登录"同城酒库"小程序，进入【附近门店】列表查询距离您最近的提货网点。</text>
        <text class="rule-para">7. 同城酒库有权在合法合规范围内对商品提货卡做出进一步说明与界定，咨询热线：4008-519-519。</text>
        <text class="rule-para">8. 关于此卡全部使用规则详见卡片查询码内《同城酒库商品提货卡使用章程》。</text>
      </view>
      <template #footer>
        <view class="rule-btn" @click="showRule = false">我知道了</view>
      </template>
    </dialog-public>
  </view>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { searchPickupPage } from '@/api/pickup'
import { formatMoney, formatProductPrice, navigate } from '@/utils'

const imgPrefix = import.meta.env.VITE_IMG_PREFIX
const userStore = useUserStore()

// ===== 状态 =====
const activeTab = ref('goods') // 'moutai' | 'goods'
const showRule = ref(false)

const TAB_CONFIG = {
  moutai: { cardType: 'MOUTAI_CARD' },
  goods:  { cardType: 'LUXURY_GOODS_CARD' },
}

// 按 tab 独立的分页状态 (Vue3 reactive 替代旧 this.$data 的嵌套对象)
const listState = reactive({
  moutai: { page: 1, pageSize: 10, hasMore: true, content: [] },
  goods:  { page: 1, pageSize: 10, hasMore: true, content: [] },
})

const currentPageState = computed(() => listState[activeTab.value])
const currentGoodsList = computed(() => currentPageState.value.content)

// ===== 列表加载 =====
const loadList = async (tab, reset = false) => {
  const state = listState[tab]
  if (state.hasMore === false && !reset) return

  if (reset) {
    state.page = 1
    state.hasMore = true
    state.content = []
  }

  // 通用参数 (cartModel=PICKUP_CARD 让后端返回 amount 等购物车相关字段)
  const commonParams = {
    cartModel: 'PICKUP_CARD',
    channel: 'WXA',
  }
  if (userStore.isLogin) {
    commonParams.memberId = userStore.memberId
  }

  try {
    const data = await searchPickupPage({
      page: state.page,
      pageSize: state.pageSize,
      cardType: TAB_CONFIG[tab].cardType,
      ...commonParams,
    })
    const items = data?.content || []
    // 每个商品做会员价处理
    const vipType = userStore.userInfo?.type
    const userInfo = userStore.userInfo || {}
    items.forEach((p) => formatProductPrice(p, vipType, userInfo))

    state.content = state.page === 1 ? items : [...state.content, ...items]
    state.hasMore = data?.hasNextPage ?? state.hasMore
    state.page++
  } catch (err) {
    console.error('[pickupCard] loadList', tab, err)
  }
}

// ===== Tab 切换 =====
const toggleTab = () => {
  const next = activeTab.value === 'moutai' ? 'goods' : 'moutai'
  activeTab.value = next
  // 切 tab 时若该 tab 数据为空则加载
  if (!listState[next].content.length) {
    loadList(next, true)
  }
}

// ===== 上拉加载 =====
const onScrollToLower = () => {
  if (currentPageState.value.hasMore) {
    loadList(activeTab.value)
  }
}

// ===== 商品点击 / 加购 =====
const goToGoodsDetail = (item) => {
  navigate(`/pages-sub/pickupCard/goodsDetail/index?productCode=${item.productCode}&cardType=${TAB_CONFIG[activeTab.value].cardType}`)
}

// TODO: getSku — 等 DialogSku 组件补全后接入
const onAddCart = (item) => {
  console.warn('[pickupCard] TODO: getSku', item.productCode)
}

// ===== 生命周期 =====
onShow(() => {
  loadList(activeTab.value, true)
})
</script>

<style scoped>
/* ===== 深蓝背景根容器 ===== */
.card-root {
  background-color: #02142D;
}

/* ===== Banner ===== */
.banner-wrap {
  position: relative;
  width: 100%;
}

.banner-img {
  width: 100%;
  display: block;
}

.banner-click {
  position: absolute;
  bottom: 40rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 200rpx;
  height: 60rpx;
}

/* ===== Tab ===== */
.tab-wrap {
  padding: 32rpx 0;
  display: flex;
  justify-content: center;
}

.tab-toggle {
  width: 160rpx;
  height: 72rpx;
  background: #fff;
  border-radius: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-icon {
  width: 120rpx;
  height: 40rpx;
}

/* ===== 商品网格 ===== */
.goods-wrap {
  padding: 0 24rpx 32rpx;
}

.goods-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
}

.goods-card {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.goods-imgbox {
  width: 100%;
  height: 280rpx;
  background: #f5f5f5;
}

.goods-img {
  width: 100%;
  height: 100%;
}

.goods-body {
  padding: 16rpx 20rpx 20rpx;
}

.goods-name {
  font-size: 26rpx;
  color: #111;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 1;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

.promotion-tag {
  display: flex;
  flex-wrap: wrap;
  gap: 6rpx;
  margin-top: 10rpx;
}

.promotion-tag text {
  font-size: 20rpx;
  color: #ff581b;
  background: #fff0eb;
  padding: 2rpx 10rpx;
  border-radius: 4rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
  margin-top: 14rpx;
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
  margin-left: 8rpx;
}

.add-btn {
  margin-left: auto;
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #ff581b;
  color: #fff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ===== 多档会员价 ===== */
.discount-row {
  margin-top: 8rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.discount-row text {
  font-size: 22rpx;
  font-weight: 500;
}

.price-plus {
  color: #241DC2;
}

.price-vip {
  color: #ffd01c;
}

.price-svip {
  color: #ff581b;
}

/* ===== 列表 footer ===== */
.list-footer {
  text-align: center;
  padding: 32rpx 0 60rpx;
  font-size: 24rpx;
  color: #999;
}

/* ===== 底部 logo ===== */
.bottom-logo {
  padding: 40rpx 0 60rpx;
  display: flex;
  justify-content: center;
}

.bottom-logo image {
  width: 200rpx;
  height: 80rpx;
}

/* ===== 规则弹窗 ===== */
.rule-text {
  padding: 24rpx 32rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.rule-para {
  font-size: 26rpx;
  color: #333;
  line-height: 1.8;
  display: block;
  margin-bottom: 16rpx;
}

.rule-btn {
  width: 600rpx;
  height: 80rpx;
  line-height: 80rpx;
  background: #241DC2;
  color: #fff;
  border-radius: 40rpx;
  text-align: center;
  font-size: 28rpx;
  margin: 24rpx auto;
}
</style>
