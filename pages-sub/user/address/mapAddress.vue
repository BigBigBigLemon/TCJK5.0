<template>
    <view class="root">
        <!-- 顶部: 城市选择 + 搜索框 (sticky) -->
        <view class="pagetop-box">
            <view class="pagetop flex-center">
                <uni-icons type="location-filled" color="#111" size="22" />
                <text class="city flex-shrink-0 flex items-center text-base font-medium"
                    @click="showDialogArea = true">{{ cityName || '未开启定位权限' }}</text>
                <uni-icons type="down" color="#111" size="14" />
                <view class="inputbox flex-center flex-1">
                    <uni-icons type="search" color="#111" size="20" />
                    <input class="search-input flex-1 text-base" v-model="keyword" placeholder="请输入您的收货地址"
                        placeholder-style="color:#999" @input="debouncedSearch" />
                </view>
            </view>
            <!-- 搜索结果（覆盖式） -->
            <view class="searchAddressList bg-card" v-if="keyword.trim()">
                <view class="searchAddressList-child flex-between" v-for="(item, i) in searchResults" :key="i"
                    @click="handleSelectAddress(item, 'search')">
                    <view class="left">
                        <view class="name text-lg font-medium">{{ item.name }}</view>
                        <view class="address text-base">{{ item.address }}</view>
                    </view>
                </view>
                <view v-if="!searchResults.length" class="da-empty text-center text-base text-tertiary">未找到相关地址</view>
            </view>
        </view>
        <!-- 地图 -->
        <view class="map-wrap">
            <TencentMap ref="mapRef" class="map" :latitude="location.lat" :longitude="location.lng" :markers="markers"
                coord-system="gcj02" @region-change="onRegionChange" />
        </view>
        <!-- 附近地址 -->
        <view class="nearaddress-list" v-if="locateStore.nearbyPois.length">
            <view class="nearaddress-item" v-for="(item, i) in locateStore.nearbyPois" :key="i"
                @click="handleSelectAddress(item, 'near')">
                <view class="name text-lg">{{ item.name }}</view>
                <view class="address text-base">{{ item.addr }}</view>
            </view>
        </view>
        <!-- 城市选择弹窗 -->
        <dialog-area :show="showDialogArea" @update:show="showDialogArea = $event" @select="handleAreaSelect" />
    </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { suggest } from '@/utils/bmap'
import { gcj02ToBd09, bd09ToGcj02 } from '@/utils/coord'
import { debounce } from '@/utils/index'
import dialogArea from '@/components/dialog-area/dialog-area.vue'
import TencentMap from '@/pages-sub/user/components/tencent-map/tencent-map.vue'
import { useLocateStore } from '@/store/locate'

const locateStore = useLocateStore()

const showDialogArea = ref(false)
const cityName = ref('')
const searchResults = ref([])
const keyword = ref('')
const handleAreaSelect = (area) => {
    cityName.value = area.name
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

const location = ref({
    lat: 0,
    lng: 0,
    cityName: '',
})
// ===== 地图 marker =====
const markers = computed(() => {
    if (!location.value.lat || !location.value.lng) return []
    return [{
        id: 1,
        latitude: location.value.lat,
        longitude: location.value.lng,
        iconPath: '/static/images/other/map-marker.png',
        width: 32,
        height: 32,
    }]
})

const mapRef = ref(null)

// ===== 逆地址编码: 复用 locate store 封装 (入参 bd09, 永不 reject) =====
const fetchReverseGeocode = async (lat, lng) => {
    const bd = gcj02ToBd09(lng, lat) // 地图中心点是 gcj02, 转 bd09 再调百度 API
    const payload = await locateStore.reverseGeocodeAddress({ lat: bd.lat, lng: bd.lng })
    if (!payload) return
    locateStore.applyNearbyPois(payload) // 逆解析完成 → 刷新"附近地址"列表
    const city = payload?.originalData?.result?.addressComponent?.city
    if (city) cityName.value = city // 拖拽跨城市时同步顶部城市名 (联动搜索 region)
}

// ===== 地图拖拽: 结束后取中心点 → 同步 marker + 逆解析 =====
const onRegionChange = (e) => {
    console.log('regionchange', e)
    if (e.phase !== 'end') return
    if (e.causedBy === 'update') return // 程序性移动(marker 同步导致), 避免自触发循环
    mapRef.value?.getCenter((center) => {
        if (!center?.latitude) return
        location.value = { ...location.value, lat: center.latitude, lng: center.longitude }
        fetchReverseGeocode(center.latitude, center.longitude)
    })
}

// ===== 类型 → 归一化映射 =====
// 注意: 百度 API 返回 bd09, 腾讯地图 (editAddress) 用 gcj02, 这里统一做 bd09 → gcj02 转换
const NORMALIZERS = {
    search: (a) => {
        const { lng, lat } = bd09ToGcj02(a.location.lng, a.location.lat)
        return {
            loginLat: lat,
            loginLon: lng,
            addressName: a.title || a.name,
            detailAddress: a.address,
        }
    },
    near: (a) => {
        const bdLat = a.point?.lat ?? a.point?.y
        const bdLng = a.point?.lng ?? a.point?.x
        const { lng, lat } = bd09ToGcj02(bdLng, bdLat)
        return {
            loginLat: lat,
            loginLon: lng,
            addressName: a.name,
            detailAddress: a.addr,
        }
    },
}
const handleSelectAddress = async (address, type) => {
    const chosen = NORMALIZERS[type]?.(address)
    if (!chosen) return
    uni.$emit('selectAddress', chosen) // 回传给上一页 (editAddress)
    uni.navigateBack()
}

onLoad((options) => {
    const locationInfo = options.locationInfo
    if (locationInfo) {
        location.value = JSON.parse(decodeURIComponent(locationInfo))
        cityName.value = location.value.cityName || '未获取到定位信息'
        // 初始逆地址解析: 拿当前坐标周边 POI, 填充"附近地址"列表
        if (location.value.lat && location.value.lng) {
            fetchReverseGeocode(location.value.lat, location.value.lng)
        }
    }
})
</script>
<style scoped>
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

/* 地图 */
.map-wrap {
    height: 500rpx;
}

.map {
    width: 100%;
    height: 500rpx;
}

/* ===== 搜索结果 ===== */
.searchAddressList {
    position: fixed;
    z-index: 10;
    top: 96rpx;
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


.nearaddress-list {
    position: fixed;
    bottom: 0;
    z-index: 1;
    width: 100%;
    height: 900rpx;
    padding: 32rpx;
    box-sizing: border-box;
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
    overflow-y: auto;
}

.nearaddress-item {
    padding: 24rpx;
    border-bottom: 1rpx solid #ddd;
}

.nearaddress-item .name {
    font-size: 30rpx;
    padding-bottom: 10rpx;
    color: #111;
}

.nearaddress-item .address {
    font-size: 24rpx;
    color: #999;
}
</style>