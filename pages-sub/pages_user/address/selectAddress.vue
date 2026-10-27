<template>
    <view class="root">
        <!-- 顶部: 城市选择 + 搜索框 (sticky) -->
        <view class="pagetop-box">
            <view class="pagetop">
                <uni-icons type="location-filled" color="#111" size="22" />
                <text class="city" @click="showDialogArea = true">{{ cityName || '定位中' }}</text>
                <uni-icons type="down" color="#111" size="14" />
                <view class="inputbox">
                    <uni-icons type="search" color="#111" size="20" />
                    <input class="search-input"  v-model="keyword" placeholder="请输入您的收货地址" placeholder-style="color:#999"
                        @input="onSearchInput" />
                </view>
            </view>
            <text class="tip">注：因各地区商品可能存在差异，请选择准确的收货地址</text>
        </view>

        <!-- 定位区域 -->
        <view class="card locatebox">
            <view class="locatebox-header">
                <text class="locatebox-title">当前定位</text>
                <text class="locatebox-action" @click="handleRepositioning">重新定位<uni-icons type="location-filled" color="#111" size="22" /></text>
            </view>
            <view class="locatebox-address" @click="handleLocateSelect">
                <template v-if="locationPermission">
                    <text class="name">{{ locateAddress?.addressName || '--' }}</text>
                    <text class="address" v-if="locateAddress?.detailAddress">{{ locateAddress.detailAddress }}</text>
                </template>
                <text v-else class="no-permission">定位服务未授权</text>
            </view>
        </view>

        <!-- 我的收货地址 -->
        <view class="card myaddress" v-if="hasLogin">
            <view class="section-head">
                <text class="section-title">我的收货地址</text>
                <text class="section-action" @click="goAddAddress">新增收货地址</text>
            </view>

            <!-- 列表 -->
            <view class="myaddress-list" v-if="addressList.length">
                <view class="myaddress-item" v-for="(item, index) in visibleAddressList" :key="item.addressId"
                    @click="handleSelectAddress(item, 'my')">
                    <view class="myaddress-item-header">
                        <text v-if="item.labelName" class="tag">{{ item.labelName }}</text>
                        <text class="address">{{ shortAddress(item.addressName) }}</text>
                    </view>
                    <text class="userinfo">{{ item.consigneeName }}&ensp;{{ item.mobile }}</text>
                </view>
                <text v-if="addressList.length > 3" class="toggle" @click="openMoreAddress = !openMoreAddress">
                    {{ openMoreAddress ? '收起' : '展开更多地址' }}
                </text>
            </view>

            <!-- 空态 -->
            <view v-else class="empty">
                <text>当前暂未添加收货地址</text>
                <view class="empty-btn" @click="goAddAddress">去添加</view>
            </view>
        </view>
        <!-- 未登录态 -->
        <view v-else class="card myaddress">
            <view class="section-head">
                <text class="section-title">我的收货地址</text>
            </view>
            <view class="empty">
                <text>登录后使用我的收货地址</text>
                <view class="empty-btn" @click="goLogin">去登录</view>
            </view>
        </view>

        <!-- 附近地址 -->
        <view class="card nearaddress" v-if="locationPermission && !searchResults.length">
            <view class="section-head">
                <text class="section-title">附近地址</text>
            </view>
            <view class="nearaddress-list" v-if="nearbyPois.length">
                <view class="nearaddress-item" v-for="(item, i) in nearbyPois" :key="i"
                    @click="handleSelectAddress(item, 'near')">
                    <text class="name">{{ item.name }}</text>
                    <text class="address">{{ item.addr }}</text>
                </view>
            </view>
        </view>

        <!-- 搜索结果 -->
        <view class="card search-result" v-if="searchResults.length">
            <view class="search-item" v-for="(item, i) in searchResults" :key="i"
                @click="handleSelectAddress(item, 'search')">
                <view class="left">
                    <text class="name">{{ item.title }}</text>
                    <text class="address">{{ item.address }}</text>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAddressStore } from '@/store/address'
import { useDepotStore } from '@/store/depot'
import { useLocateStore } from '@/store/locate'
import { suggest } from '@/utils/bmap'
import { debounce } from '@/utils/index'

const userStore = useUserStore()
const addressStore = useAddressStore()
const depotStore = useDepotStore()
const locateStore = useLocateStore()

const hasLogin = computed(() => userStore.isLogin)
const locationPermission = computed(() => locateStore.locationPermission)
const addressList = computed(() => addressStore.addressList)

// ===== 状态 =====
const keyword = ref('')
const searchResults = ref([])
const showDialogArea = ref(false)
const openMoreAddress = ref(false)
const cityName = ref('')
const locateAddress = ref({}) // { addressName, detailAddress, loginLat, loginLon }

// ===== 从 store 读的计算属性 =====
const nearbyPois = computed(() => locateStore.nearbyPois)

// ===== 定位区域显示的可见地址列表 =====
const visibleAddressList = computed(() => {
    if (openMoreAddress.value) return addressList.value
    return addressList.value.slice(0, 3)
})

// ===== 简洁地址: "&&" → " - " =====
const shortAddress = (name) => name?.replace(/&&/g, ' - ') || ''

// ===== 搜索输入防抖 =====
const debouncedSearch = debounce(async () => {
    if (!keyword.value.trim()) {
        searchResults.value = []
        return
    }
    try {
        const { originalData } = await suggest({
            query: keyword.value,
            region: cityName.value || '太原',
        })
        searchResults.value = (originalData || []).filter(
            (i) => i.location && i.type !== '城市' && i.type !== '村庄' && i.type !== '乡镇'
        )
    } catch (err) {
        console.warn('搜索地址失败:', err)
    }
}, 300)

const onSearchInput = () => debouncedSearch()

// ===== 重新定位 =====
const handleRepositioning = async () => {
    if (!locationPermission.value) {
        uni.openSetting({
            success: async (res) => {
                if (res.authSetting?.['scope.userLocation']) {
                    await initLocate()
                }
            },
        })
        return
    }
    await initLocate()
}

// ===== 定位 + 逆地理 → store 状态 =====
const initLocate = async () => {
  await locateStore.checkPermission()
  if (!locateStore.locationPermission) return
  const res = await locateStore.getLocation()
  if (!res) return

  // 显式链式: API 请求 + 状态写入分离
  const payload = await locateStore.reverseGeocodeAddress()
  if (payload) locateStore.applyGeocodeResult(payload)

  // 读取 store 已填好的结构化数据渲染页面
  const marker = locateStore.currentLocationMarker
  if (marker?.addressName) {
    locateAddress.value = marker
    cityName.value = marker.city || locateStore.currentAddress?.split(' ')[0] || ''
  } else {
    // 兜底: 逆地理失败时显示坐标
    locateAddress.value = {
      addressName: res.latitude.toFixed(5) + ', ' + res.longitude.toFixed(5),
      loginLat: res.latitude,
      loginLon: res.longitude,
    }
  }
}

// ===== 点击定位区域选择当前定位 =====
const handleLocateSelect = () => {
    if (!locationPermission.value) return
    if (!locateAddress.value.addressName) return
    handleSelectAddress(
        {
            loginLat: locateAddress.value.loginLat,
            loginLon: locateAddress.value.loginLon,
            addressName: locateAddress.value.addressName,
            detailAddress: locateAddress.value.detailAddress,
        },
        'location'
    )
}

// ===== 选中地址, 查最近门店, 返回上一页 =====
const handleSelectAddress = async (address, type) => {
    let chosen = {}
    switch (type) {
        case 'search':
            if (!address.location) return
            chosen = {
                loginLat: address.location.lat,
                loginLon: address.location.lng,
                addressName: address.title,
                detailAddress: address.address,
            }
            break
        case 'location':
            chosen = address
            break
        case 'my':
            chosen = address
            break
        case 'near':
            chosen = {
                loginLat: address.point?.lat || address.point?.y,
                loginLon: address.point?.lng || address.point?.x,
                addressName: address.name,
                detailAddress: address.addr,
            }
            break
    }

    addressStore.setChosenAddress(chosen)
    depotStore.clearChosenDelivery()

    // 查最近门店, 更新 recommendDepot, 自动触发首页刷新 (watch 已在 home/index.vue)
    await depotStore.fetchDepotList({ lat: chosen.loginLat, lon: chosen.loginLon })
    depotStore.setChosenDelivery(depotStore.recommendDepot)
    uni.navigateBack()
}

// ===== 选中地区弹框 =====
const selectArea = (city) => {
    showDialogArea.value = false
    cityName.value = city?.baiduName || city?.name || ''
}

// ===== 跳转 =====
const goAddAddress = () => uni.navigateTo({ url: '/pages-sub/pages_user/address/add' })
const goLogin = () => uni.showToast({ title: '登录页待创建', icon: 'none' })

// ===== onLoad =====
onLoad(async () => {
    if (hasLogin.value) {
        try {
            await addressStore.fetchAddressList()
        } catch (_) {
            // 地址为空不阻塞
        }
    }
    // 用 store 已有城市, 否则去定位
    const storeAddr = locateStore.currentAddress
    if (storeAddr) {
        const match = storeAddr.match(/^([^市区县]+(?:市|区|县))/)
        cityName.value = match?.[1] || ''
    }
    if (!cityName.value || !locateAddress.value.addressName) {
        initLocate()
    }
})

// ===== 登录后自动刷新地址列表 =====
watch(
    () => userStore.isLogin,
    (val) => {
        if (val) addressStore.fetchAddressList()
    }
)
</script>

<style scoped>
/* ===== 容器 ===== */
.root {
    min-height: 100vh;
    padding: 0 32rpx 32rpx;
    background-color: #F5F5F5;
}

/* ===== 顶部 sticky ===== */
.pagetop-box {
    position: sticky;
    top: 0;
    left: 0;
    z-index: 10;
}

.pagetop {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 96rpx;
    padding: 0 32rpx;
    margin: 0 -32rpx;
    background-color: #fff;
    gap: 4rpx;
}

.pagetop .city {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    height: 64rpx;
    font-size: 24rpx;
    font-weight: 500;
}

.inputbox {
    flex: 1;
    display: flex;
    align-items: center;
    height: 64rpx;
    margin-left: 32rpx;
    padding: 0 24rpx;
    border: 1rpx solid #999;
    border-radius: 64rpx;
}

.inputbox .search-input {
    flex: 1;
    font-size: 24rpx;
    padding-left: 16rpx;
}

.tip {
    display: block;
    padding: 16rpx;
    margin: 0 -32rpx;
    text-align: center;
    font-size: 24rpx;
    color: #FF581B;
    background-color: #FFF2ED;
}

/* ===== 公共卡片 ===== */
.card {
    padding: 32rpx;
    margin-top: 32rpx;
    background-color: #fff;
    border-radius: 12rpx;
}

.section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 24rpx;
    color: #757575;
}

.section-title {
    display: flex;
    align-items: center;
}

.section-action {
    color: #241DC2;
    border: 1rpx solid #eee;
    border-radius: 64rpx;
    padding: 16rpx 22rpx;
}

/* ===== 定位区域 ===== */
.locatebox-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.locatebox-header text:last-child::after{
    content: '';
    width: 24rpx;
    height: 24rpx;
    margin-left: 8rpx;
    background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/Location4.png") center;
    background-size: 100% 100%;
}

.locatebox-title {
    font-size: 24rpx;
    color: #999;
}

.locatebox-action {
    font-size: 24rpx;
    color: #241DC2;
}

.locatebox-address {
    margin-top: 40rpx;
}

.locatebox-address .name {
    display: block;
    line-height: 42rpx;
    font-size: 28rpx;
    font-weight: 500;
}

.locatebox-address .address {
    display: block;
    margin-top: 8rpx;
    line-height: 36rpx;
    font-size: 24rpx;
    color: #757575;
}

.locatebox-address .no-permission {
    font-size: 24rpx;
    color: #999;
}

/* ===== 我的收货地址 ===== */
.myaddress-list {
    margin-top: 40rpx;
}

.myaddress-item+.myaddress-item {
    margin-top: 40rpx;
}

.myaddress-item-header {
    display: flex;
    align-items: center;
    height: 42rpx;
}

.myaddress-item-header .tag {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    height: 32rpx;
    padding: 0 12rpx;
    font-size: 20rpx;
    color: #fff;
    background-color: #241DC2;
    border-radius: 32rpx 32rpx 4rpx 32rpx;
}

.myaddress-item-header .address {
    flex: 1;
    margin-left: 8rpx;
    font-size: 28rpx;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.myaddress-item .userinfo {
    display: flex;
    margin-top: 8rpx;
    line-height: 36rpx;
    font-size: 24rpx;
    color: #757575;
}

.toggle {
    display: flex;
    align-items: center;
    width: fit-content;
    margin: 40rpx auto 0;
    font-size: 24rpx;
    color: #757575;
}

.empty {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 40rpx;
}

.empty text {
    font-size: 24rpx;
    color: #757575;
}

.empty-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 64rpx;
    padding: 0 24rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #fff;
    background-color: #241DC2;
    border-radius: 64rpx;
}

/* ===== 附近地址 ===== */
.nearaddress-list {
    margin-top: 40rpx;
}

.nearaddress-item+.nearaddress-item {
    margin-top: 40rpx;
}

.nearaddress-item .name {
    display: block;
    line-height: 42rpx;
    font-size: 28rpx;
    font-weight: 500;
}

.nearaddress-item .address {
    display: block;
    margin-top: 8rpx;
    line-height: 36rpx;
    font-size: 24rpx;
    color: #757575;
}

/* ===== 搜索结果 ===== */
.search-result {
    padding: 0;
    margin-top: 32rpx;
    background-color: #fff;
    border-radius: 12rpx;
    overflow: hidden;
}

.search-item {
    display: flex;
    justify-content: space-between;
    padding: 32rpx;
    border-top: 1rpx solid #F5F5F5;
}

.search-item:first-child {
    border-top: none;
}

.search-item .name {
    display: block;
    line-height: 42rpx;
    font-size: 28rpx;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.search-item .address {
    display: block;
    margin-top: 8rpx;
    line-height: 36rpx;
    font-size: 24rpx;
    color: #757575;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>
