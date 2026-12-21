<template>
  <view class="root bg-bg hide-scrollbar">
        <!-- 顶部: 城市选择 + 搜索框 (sticky) -->
        <view class="pagetop-box">
            <view class="pagetop flex-center">
                <uni-icons type="location-filled" color="#111" size="22" />
                <text class="city flex-shrink-0 flex  text-base font-w500"
                    @click="showDialogArea = true">{{ cityName || '未开启定位权限' }}</text>
                <uni-icons type="down" color="#111" size="14" />
                <view class="inputbox flex-center flex-1">
                    <uni-icons type="search" color="#111" size="20" />
                    <input class="search-input flex-1 text-base" v-model="keyword" placeholder="请输入您的收货地址"
                        placeholder-style="color:#999" @input="debouncedSearch" />
                </view>
            </view>
            <view class="tip text-center text-base text-color-accent">注：因各地区商品可能存在差异，请选择准确的收货地址</view>
        </view>

        <!-- 定位区域 -->
        <view class="card locatebox bg-card radius-md">
            <view class="locatebox-header flex-between">
                <text class="locatebox-title text-base text-color-tertiary">当前定位</text>
                <text class="locatebox-action text-base text-color-brand" @click="handleRepositioning">重新定位</text>
            </view>
            <view class="locatebox-address" @click="handleLocateSelect">
                <template v-if="locateStore.locationPermission">
                    <view class="name text-lg">{{ locateAddress?.addressName }}</view>
                    <view class="address text-base" v-if="locateAddress?.detailAddress">{{
                        locateAddress.detailAddress }}</view>
                </template>
                <view v-else class="no-permission text-base text-color-tertiary">定位服务未授权</view>
            </view>
        </view>

        <!-- 我的收货地址 -->
        <view class="card myaddress bg-card radius-md" v-if="userStore.isLogin">
            <view class="section-head flex-between text-base">
                <text class="section-title flex ">我的收货地址</text>
                <text class="section-action text-color-brand border" @click="goEditAddress">新增收货地址</text>
            </view>

            <!-- 列表 -->
            <view class="myaddress-list" v-if="addressStore.addressList.length">
                <view class="myaddress-item" v-for="item in visibleAddressList" :key="item.addressId"
                    @click="handleSelectAddress(item, 'my')">
                    <view class="myaddress-item-header flex ">
                        <text v-if="item.labelName" class="tag">{{
                            item.labelName }}</text>
                        <text class="address flex-1 text-lg font-w500 text-ellipsis">{{ shortAddress(item.addressName)
                        }}</text>
                    </view>
                    <text class="userinfo flex text-base">{{ item.consigneeName }}&ensp;{{ item.mobile }}</text>
                </view>
                <text v-if="addressStore.addressList.length > 3" class="toggle flex  text-base"
                    @click="openMoreAddress = !openMoreAddress">
                    {{ openMoreAddress ? '收起' : '展开更多地址' }}
                </text>
            </view>

            <!-- 空态 -->
            <view v-else class="empty flex-between">
                <text class="text-base">当前暂未添加收货地址</text>
                <view class="empty-btn flex-center text-base font-w500 text-color-inverse bg-brand" @click="goEditAddress">去添加
                </view>
            </view>
        </view>
        <!-- 未登录态 -->
        <view v-else class="card myaddress bg-card radius-md">
            <view class="section-head flex-between text-base">
                <text class="section-title flex ">我的收货地址</text>
            </view>
            <view class="empty flex-between">
                <text class="text-base">登录后使用我的收货地址</text>
                <view class="empty-btn flex-center text-base font-w500 text-color-inverse bg-brand"
                    @click="loginModalShow = true">去登录
                </view>
            </view>
        </view>

        <!-- 附近地址 -->
        <view class="card nearaddress bg-card radius-md" v-if="locateStore.locationPermission && !searchResults.length">
            <view class="section-head flex-between text-base">
                <text class="section-title flex ">附近地址</text>
            </view>
            <view class="nearaddress-list" v-if="locateStore.nearbyPois.length">
                <view class="nearaddress-item" v-for="(item, i) in locateStore.nearbyPois" :key="i"
                    @click="handleSelectAddress(item, 'near')">
                    <view class="name text-lg">{{ item.name }}</view>
                    <view class="address text-base">{{ item.addr }}</view>
                </view>
            </view>
        </view>

        <!-- 搜索结果（覆盖式） -->
        <view class="searchAddressList bg-card" :style="{ top: searchListTop }" v-if="keyword.trim()">
            <view class="searchAddressList-child flex-between" v-for="(item, i) in searchResults" :key="i"
                @click="handleSelectAddress(item, 'search')">
                <view class="left">
                    <view class="name text-lg font-w500">{{ item.name }}</view>
                    <view class="address text-base">{{ item.address }}</view>
                </view>
            </view>
            <view v-if="!searchResults.length" class="da-empty text-center text-base text-color-tertiary">未找到相关地址</view>
        </view>
    </view>

    <!-- 城市选择弹窗 -->
    <dialog-area :show="showDialogArea" @update:show="showDialogArea = $event" @select="handleAreaSelect" />
    <!-- 登录弹窗 -->
    <dialog-login v-model:show="loginModalShow" @login-success="onLoginSuccess" />
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { useLocateStore } from '@/store/locate'
import { suggest } from '@/utils/bmap'
import { debounce } from '@/utils/index'
import { getNavInfo } from '@/utils/nav'

const userStore = useUserStore()
const addressStore = useAddressStore()
const depotStore = useDepotStore()
const locateStore = useLocateStore()

const loginModalShow = ref(false)
// ===== 状态 =====
const keyword = ref('')
const searchResults = ref([])
const showDialogArea = ref(false)
const openMoreAddress = ref(false)
const cityName = ref('')
const locateAddress = ref({})

// ===== 计算属性 =====
const visibleAddressList = computed(() => {
    const list = addressStore.addressList
    return openMoreAddress.value ? list : list.slice(0, 3)
})

/** 搜索结果层 top = 导航栏高度 + 搜索栏 96rpx */
const searchListTop = computed(() => {
    const { navigationBarHeightRpx } = getNavInfo()
    return navigationBarHeightRpx + 96 + 'rpx'
})

// ===== 工具 =====
const shortAddress = (name) => name?.replace(/&&/g, ' - ') || ''

// ===== 类型 → 归一化映射 =====
const NORMALIZERS = {
    search: (a) => ({
        loginLat: a.location.lat,
        loginLon: a.location.lng,
        addressName: a.title || a.name,
        detailAddress: a.address,
    }),
    location: (a) => a,
    my: (a) => a,
    near: (a) => ({
        loginLat: a.point?.lat || a.point?.y,
        loginLon: a.point?.lng || a.point?.x,
        addressName: a.title || a.name,
        detailAddress: a.addr,
    }),
}

// ===== 搜索 =====
const debouncedSearch = debounce(async () => {
    const kw = keyword.value.trim()
    if (!kw) { searchResults.value = []; return }
    try {
        const { result } = await suggest({
            query: kw,
            region: cityName.value || '太原',
        })
        searchResults.value = (result || []).filter(
            (i) => i.location && i.type !== '城市' && i.type !== '村庄' && i.type !== '乡镇'
        )
    } catch (err) {
        console.warn('搜索地址失败:', err)
    }
}, 300)

// ===== 重新定位 =====
const handleRepositioning = async () => {
    if (!locateStore.locationPermission) {
        uni.openSetting({
            success: (res) => {
                if (res.authSetting?.['scope.userLocation']) initLocate()
            },
        })
        return
    }
    await initLocate()
}

// ===== 定位 + 逆地理 =====
const initLocate = async () => {
    await locateStore.checkPermission()
    if (!locateStore.locationPermission) return
    const res = await locateStore.getLocation()
    if (!res) return

    const payload = await locateStore.reverseGeocodeAddress()
    if (payload) locateStore.applyGeocodeResult(payload)

    const marker = locateStore.currentLocationMarker
    if (marker?.addressName) {
        locateAddress.value = marker
        cityName.value = marker.city || locateStore.currentAddress?.split(' ')[0] || ''
    } else {
        locateAddress.value = {
            addressName: '地址解析失败, 请检查定位开启状态',
            loginLat: res.latitude,
            loginLon: res.longitude,
        }
    }
}

// ===== 点击定位区域 =====
const handleLocateSelect = () => {
    if (!locateStore.locationPermission || !locateAddress.value.addressName) return
    handleSelectAddress(locateAddress.value, 'location')
}

// ===== 选中地址 → 查门店 → 更新缓存 → 返回 =====
const handleSelectAddress = async (address, type) => {
    const chosen = NORMALIZERS[type]?.(address)
    if (!chosen) return

    addressStore.setChosenAddress(chosen)

    // 用新地址坐标查推荐门店, 同步重置配送门店缓存
    try {
        await depotStore.fetchDepotList({
            lat: chosen.loginLat,
            lon: chosen.loginLon,
        }, true)
        // fetchDepotList 已自动把首个结果写入 recommendDepot, 同步为当前配送门店
        depotStore.setChosenDelivery(depotStore.recommendDepot)
    } catch (_) { }

    uni.navigateBack()
}

// ===== 选中三级地区 =====
const handleAreaSelect = async ({ city }) => {
    cityName.value = city?.name || ''
}

// ===== 跳转 =====
const goEditAddress = () => uni.navigateTo({ url: '/pages-sub/user/address/editAddress?mode=add' })

// ===== onLoad =====
onLoad(async () => {
    if (userStore.isLogin) {
        await addressStore.fetchAddressList().catch(() => { })
    }
    const match = locateStore.currentAddress?.match(/^([^市区县]+(?:市|区|县))/)
    cityName.value = match?.[1] || ''
    if (!cityName.value || !locateAddress.value.addressName) {
        initLocate()
    }
})

// ===== 登录后自动刷新 =====
const onLoginSuccess = async () => {
    await addressStore.fetchAddressList()
    loginModalShow.value = false
}
</script>

<style scoped>
/* selectAddress: 前缀 sa-，BEM 结构 —— 仅保留非原子化值 */
.root {
    min-height: 100vh;
}

/* ===== 顶部 sticky ===== */
.pagetop-box {
    position: sticky;
    top: 0;
    left: 0;
    z-index: 10;
    background-color: #fff;
}

.pagetop {
    height: 96rpx;
    padding: 0 var(--spacing-lg);
}

.pagetop .city {
    line-height: 96rpx;
    padding: 0 10rpx;
}

.inputbox {
    height: 64rpx;
    margin-left: var(--spacing-lg);
    padding: 0 var(--spacing-md);
    border: 1rpx solid var(--color-text-tertiary);
    border-radius: 64rpx;
}

.inputbox .search-input {
    height: 64rpx;
    padding-left: var(--spacing-sm);
}

.tip {
    padding: var(--spacing-sm);
    background-color: #FFF2ED;
}

/* ===== 卡片组合 ===== */
.card {
    padding: var(--spacing-lg);
    margin-top: var(--spacing-lg);
}

.section-head {
    color: #757575;
}

.section-action {
    border-radius: 64rpx;
    padding: 16rpx 22rpx;
}

/* ===== 定位区 ===== */
.locatebox-action {
    display: inline-flex;
    align-items: center;
}

.locatebox-action::after {
    content: '';
    width: 24rpx;
    height: 24rpx;
    margin-left: 8rpx;
    background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/Location4.png") center;
    background-size: 100% 100%;
}

.locatebox-address {
    margin-top: var(--spacing-xl);
}

.locatebox-address .name {
    line-height: 46rpx;
}

.locatebox-address .address {
    margin-top: 8rpx;
    line-height: 36rpx;
    color: #999;
}

/* ===== 我的收货地址 ===== */
.myaddress-list {
    margin-top: var(--spacing-xl);
}

.myaddress-item+.myaddress-item {
    margin-top: var(--spacing-xl);
}

.myaddress-item-header {
    height: 42rpx;
}

.myaddress-item-header .tag {
    height: 32rpx;
    line-height: 32rpx;
    padding: 2rpx 14rpx;
    font-size: 20rpx;
    color: #fff;
    background-color: #241DC2;
    border-radius: 32rpx 32rpx 4rpx 32rpx;
}

.myaddress-item-header .address {
    margin-left: 8rpx;
    white-space: nowrap;
}

.myaddress-item .userinfo {
    margin-top: 8rpx;
    line-height: 36rpx;
    color: #757575;
}

.toggle {
    width: fit-content;
    margin: var(--spacing-xl) auto 0;
    color: #757575;
}

.empty {
    margin-top: var(--spacing-xl);
}

.empty text {
    color: #757575;
}

.empty-btn {
    padding: 16rpx 22rpx;
    border-radius: 64rpx;
}

/* ===== 附近地址 ===== */
.nearaddress-list {
    margin-top: var(--spacing-xl);
}

.nearaddress-item+.nearaddress-item {
    margin-top: var(--spacing-xl);
}

.nearaddress-item .name {
    line-height: 46rpx;
}

.nearaddress-item .address {
    margin-top: 8rpx;
    line-height: 36rpx;
    color: #999;
}

/* ===== 搜索结果 ===== */
.searchAddressList {
    position: fixed;
    z-index: 10;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 16rpx var(--spacing-page) var(--spacing-page);
    overflow-y: auto;
}

.searchAddressList-child {
    padding: var(--spacing-lg) 0;
    border-top: 1rpx solid var(--color-divider);
}

.searchAddressList-child:first-child {
    border-top: none;
}

.searchAddressList-child .left {
    flex: 1;
    overflow: hidden;
}

.searchAddressList-child .name {
    line-height: 46rpx;
    white-space: nowrap;
}

.searchAddressList-child .address {
    margin-top: 8rpx;
    line-height: 36rpx;
    color: #999;
    white-space: nowrap;
}

.searchAddressList .da-empty {
    padding-top: 120rpx;
}
</style>
