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
                    <input class="search-input" v-model="keyword" placeholder="请输入您的收货地址" placeholder-style="color:#999"
                        @input="debouncedSearch" />
                </view>
            </view>
            <text class="tip">注：因各地区商品可能存在差异，请选择准确的收货地址</text>
        </view>

        <!-- 定位区域 -->
        <view class="card locatebox">
            <view class="locatebox-header">
                <text class="locatebox-title">当前定位</text>
                <text class="locatebox-action" @click="handleRepositioning">重新定位<uni-icons type="location-filled"
                        color="#111" size="22" /></text>
            </view>
            <view class="locatebox-address" @click="handleLocateSelect">
                <template v-if="locateStore.locationPermission">
                    <text class="name">{{ locateAddress?.addressName || '--' }}</text>
                    <text class="address" v-if="locateAddress?.detailAddress">{{ locateAddress.detailAddress }}</text>
                </template>
                <text v-else class="no-permission">定位服务未授权</text>
            </view>
        </view>

        <!-- 我的收货地址 -->
        <view class="card myaddress" v-if="userStore.isLogin">
            <view class="section-head">
                <text class="section-title">我的收货地址</text>
                <text class="section-action" @click="goAddAddress">新增收货地址</text>
            </view>

            <!-- 列表 -->
            <view class="myaddress-list" v-if="addressStore.addressList.length">
                <view class="myaddress-item" v-for="item in visibleAddressList" :key="item.addressId"
                    @click="handleSelectAddress(item, 'my')">
                    <view class="myaddress-item-header">
                        <text v-if="item.labelName" class="tag">{{ item.labelName }}</text>
                        <text class="address">{{ shortAddress(item.addressName) }}</text>
                    </view>
                    <text class="userinfo">{{ item.consigneeName }}&ensp;{{ item.mobile }}</text>
                </view>
                <text v-if="addressStore.addressList.length > 3" class="toggle"
                    @click="openMoreAddress = !openMoreAddress">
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
        <view class="card nearaddress" v-if="locateStore.locationPermission && !searchResults.length">
            <view class="section-head">
                <text class="section-title">附近地址</text>
            </view>
            <view class="nearaddress-list" v-if="locateStore.nearbyPois.length">
                <view class="nearaddress-item" v-for="(item, i) in locateStore.nearbyPois" :key="i"
                    @click="handleSelectAddress(item, 'near')">
                    <text class="name">{{ item.name }}</text>
                    <text class="address">{{ item.addr }}</text>
                </view>
            </view>
        </view>

        <!-- 搜索结果（覆盖式） -->
        <view class="searchAddressList" v-if="keyword.trim()">
            <view class="searchAddressList-child" v-for="(item, i) in searchResults" :key="i"
                @click="handleSelectAddress(item, 'search')">
                <view class="left">
                    <text class="name">{{ item.title }}</text>
                    <text class="address">{{ item.address }}</text>
                </view>
            </view>
            <view v-if="!searchResults.length" class="da-empty">未找到相关地址</view>
        </view>
    </view>

    <!-- 城市选择弹窗 -->
    <dialog-area :show="showDialogArea" @update:show="showDialogArea = $event" @select="handleAreaSelect" />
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
import dialogArea from '@/components/dialog-area/dialog-area.vue'

const userStore = useUserStore()
const addressStore = useAddressStore()
const depotStore = useDepotStore()
const locateStore = useLocateStore()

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

// ===== 工具 =====
const shortAddress = (name) => name?.replace(/&&/g, ' - ') || ''

const refreshDepot = async (lat, lon) => {
    depotStore.clearChosenDelivery()
    await depotStore.fetchDepotList({ lat, lon })
    depotStore.setChosenDelivery(depotStore.recommendDepot)
}

// ===== 类型 → 归一化映射 =====
const NORMALIZERS = {
    search: (a) => ({
        loginLat: a.location.lat,
        loginLon: a.location.lng,
        addressName: a.title,
        detailAddress: a.address,
    }),
    location: (a) => a,
    my: (a) => a,
    near: (a) => ({
        loginLat: a.point?.lat || a.point?.y,
        loginLon: a.point?.lng || a.point?.x,
        addressName: a.name,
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

// ===== 选中地址 → 查门店 → 返回 =====
const handleSelectAddress = async (address, type) => {
    const chosen = NORMALIZERS[type]?.(address)
    if (!chosen) return

    addressStore.setChosenAddress(chosen)
    await refreshDepot(chosen.loginLat, chosen.loginLon)
    uni.navigateBack()
}

// ===== 选中三级地区 =====
const handleAreaSelect = async ({ city }) => {
    cityName.value = city?.name || ''
    const { loginLat, loginLon } = locateAddress.value
    if (loginLat && loginLon) await refreshDepot(loginLat, loginLon)
}

// ===== 跳转 =====
const goAddAddress = () => uni.navigateTo({ url: '/pages-sub/pages_user/address/add' })
const goLogin = () => uni.showToast({ title: '登录页待创建', icon: 'none' })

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
watch(
    () => userStore.isLogin,
    (val) => { if (val) addressStore.fetchAddressList() }
)
</script>

<style scoped>
/* selectAddress: 前缀 sa-，BEM 结构 */
.root {
    min-height: 100vh;
    padding: 0 var(--spacing-page) var(--spacing-page);
    background-color: var(--color-bg);
}

.root.hide-scrollbar { scrollbar-width: none; }
.root.hide-scrollbar::-webkit-scrollbar { display: none; width: 0; height: 0; }

/* ===== 顶部 sticky（注：position: sticky 在部分基础库下可能失效，如遇问题改用 scroll-view 容器）===== */
.pagetop-box { position: sticky; top: 0; left: 0; z-index: 10; }

.pagetop {
    display: flex; align-items: center; justify-content: space-between;
    height: 96rpx; padding: 0 var(--spacing-lg); margin: 0 calc(var(--spacing-lg) * -1);
    background-color: var(--color-card); gap: 4rpx;
}
.pagetop .city {
    flex-shrink: 0; display: flex; align-items: center; height: 64rpx;
    font-size: var(--font-base); font-weight: 500;
}
.inputbox {
    flex: 1; display: flex; align-items: center; height: 64rpx;
    margin-left: var(--spacing-lg); padding: 0 var(--spacing-md);
    border: 1rpx solid var(--color-text-tertiary); border-radius: 64rpx;
}
.inputbox .search-input { flex: 1; font-size: var(--font-base); padding-left: var(--spacing-sm); }

.tip {
    display: block; padding: var(--spacing-sm); margin: 0 calc(var(--spacing-lg) * -1);
    text-align: center; font-size: var(--font-base);
    color: var(--brand-accent); background-color: #FFF2ED;
}

/* ===== 卡片 ===== */
.card {
    padding: var(--spacing-lg); margin-top: var(--spacing-lg);
    background-color: var(--color-card); border-radius: var(--radius-md);
}

.section-head { display: flex; align-items: center; justify-content: space-between; font-size: var(--font-base); color: #757575; }
.section-title { display: flex; align-items: center; }
.section-action {
    color: var(--brand-primary); border: 1rpx solid var(--color-border);
    border-radius: 64rpx; padding: 16rpx 22rpx;
}

/* ===== 定位区 ===== */
.locatebox-header { display: flex; align-items: center; justify-content: space-between; }
.locatebox-header text:last-child::after {
    content: ''; width: 24rpx; height: 24rpx; margin-left: 8rpx;
    background: url("https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/Location4.png") center;
    background-size: 100% 100%;
}
.locatebox-title { font-size: var(--font-base); color: var(--color-text-tertiary); }
.locatebox-action { font-size: var(--font-base); color: var(--brand-primary); }
.locatebox-address { margin-top: var(--spacing-xl); }
.locatebox-address .name { display: block; line-height: 42rpx; font-size: var(--font-lg); font-weight: 500; }
.locatebox-address .address { display: block; margin-top: 8rpx; line-height: 36rpx; font-size: var(--font-base); color: #757575; }
.locatebox-address .no-permission { font-size: var(--font-base); color: var(--color-text-tertiary); }

/* ===== 我的收货地址 ===== */
.myaddress-list { margin-top: var(--spacing-xl); }
.myaddress-item+.myaddress-item { margin-top: var(--spacing-xl); }
.myaddress-item-header { display: flex; align-items: center; height: 42rpx; }
.myaddress-item-header .tag {
    flex-shrink: 0; display: flex; align-items: center;
    height: 32rpx; padding: 0 12rpx; font-size: var(--font-xs);
    color: var(--color-text-inverse); background-color: var(--brand-primary);
    border-radius: 32rpx 32rpx 4rpx 32rpx;
}
.myaddress-item-header .address {
    flex: 1; margin-left: 8rpx; font-size: var(--font-lg); font-weight: 500;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.myaddress-item .userinfo { display: flex; margin-top: 8rpx; line-height: 36rpx; font-size: var(--font-base); color: #757575; }

.toggle {
    display: flex; align-items: center; width: fit-content;
    margin: var(--spacing-xl) auto 0; font-size: var(--font-base); color: #757575;
}
.empty { display: flex; align-items: center; justify-content: space-between; margin-top: var(--spacing-xl); }
.empty text { font-size: var(--font-base); color: #757575; }
.empty-btn {
    display: flex; align-items: center; justify-content: center;
    height: 64rpx; padding: 0 var(--spacing-md);
    font-size: var(--font-base); font-weight: 500;
    color: var(--color-text-inverse); background-color: var(--brand-primary);
    border-radius: 64rpx;
}

/* ===== 附近地址 ===== */
.nearaddress-list { margin-top: var(--spacing-xl); }
.nearaddress-item+.nearaddress-item { margin-top: var(--spacing-xl); }
.nearaddress-item .name { display: block; line-height: 42rpx; font-size: var(--font-lg); font-weight: 500; }
.nearaddress-item .address { display: block; margin-top: 8rpx; line-height: 36rpx; font-size: var(--font-base); color: #757575; }

/* ===== 搜索结果（覆盖式） ===== */
.searchAddressList {
    position: fixed; z-index: 10; top: 96rpx; left: 0; right: 0; bottom: 0;
    padding: 16rpx var(--spacing-page) var(--spacing-page);
    background-color: var(--color-card); overflow-y: auto;
}
.searchAddressList-child {
    display: flex; justify-content: space-between;
    padding: var(--spacing-lg) 0; border-top: 1rpx solid var(--color-divider);
}
.searchAddressList-child:first-child { border-top: none; }
.searchAddressList-child .left { flex: 1; overflow: hidden; }
.searchAddressList-child .name {
    display: block; line-height: 42rpx; font-size: var(--font-lg); font-weight: 500;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.searchAddressList-child .address {
    display: block; margin-top: 8rpx; line-height: 36rpx; font-size: var(--font-base); color: #757575;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.searchAddressList .da-empty { padding-top: 120rpx; text-align: center; font-size: var(--font-base); color: var(--color-text-tertiary); }
</style>
