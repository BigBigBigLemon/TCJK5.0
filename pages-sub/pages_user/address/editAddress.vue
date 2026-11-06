<template>
    <view class="root">
        <!-- 地图选点区 -->
        <view class="map-wrap">
            <TencentMap ref="mapRef" class="map" :latitude="addressInfo.loginLat" :longitude="addressInfo.loginLon"
                :markers="markers" coord-system="gcj02" :enable-scroll="false" />
        </view>

        <!-- 表单区 -->
        <view class="form-card">
            <view class="addressbox" v-if="locateStore.locationPermission">
                <view class="leftbox">
                    <view class="title">{{ addressInfo.title }}</view>
                    <view class="address">{{ addressInfo.detailTitle }}</view>
                </view>
                <view class="modify-btn" @click="goMapAddress">修改地址</view>
            </view>
            <view class="addressbox noPermission" v-else>
                <view class="modify-btn" @click="goMapAddress">请选择定位地址</view>
            </view>


            <!-- 门牌号 -->
            <view class="form-item">
                <text class="label">门牌号</text>
                <input class="value" v-model="addressInfo.streetMember" placeholder="详细地址, 例2单元2401"
                    placeholder-class="placeholder" />
            </view>

            <!-- 标签 -->
            <view class="form-item">
                <text class="label">标签</text>
                <view class="tag-list">
                    <text v-for="t in tags" :key="t.id" class="tag"
                        :class="{ active: addressInfo.labelName === t.labelName }"
                        @click="addressInfo.labelName = addressInfo.labelName === t.labelName ? '' : t.labelName">{{
                            t.labelName }}</text>
                </view>
            </view>

            <!-- 联系人 -->
            <view class="form-item">
                <text class="label">联系人</text>
                <input class="value bt" v-model="addressInfo.consigneeName" placeholder="请填写收货人姓名"
                    placeholder-class="placeholder" />
            </view>

            <!-- 手机号 -->
            <view class="form-item">
                <text class="label">手机号</text>
                <input class="value" v-model="addressInfo.mobile" type="number" maxlength="11" placeholder="请填写收获手机号码"
                    placeholder-class="placeholder" />
            </view>
        </view>

        <!-- 底部按钮 -->
        <view class="footer">
            <view class="btn-save" @click="handleSave">保存并使用地址</view>
            <view v-if="mode === 'edit'" class="btn-del" @click="handleDelete">删除地址</view>
        </view>
    </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { useLocateStore } from '@/store/locate'
import { useAddressStore } from '@/store/address'
import { decodeGeo } from '@/api/geo'
import { getAllLabels, deleteAddress, saveOrUpdateAddress } from '@/api/address'
import TencentMap from '@/pages-sub/components/tencent-map/tencent-map.vue'
import { DEFAULT_LAT, DEFAULT_LON } from '@/utils/constants'

const locateStore = useLocateStore()
const addressStore = useAddressStore()

// ===== 模式 =====
/** 'add' 新增 | 'edit' 编辑 */
const mode = ref('add')
const TITLE_MAP = { add: '新增收货地址', edit: '编辑收货地址' }

// ===== 标签列表 (接口动态获取) =====
const tags = ref([])

// ===== 表单核心对象 (addressInfo 完整结构) =====
const addressInfo = reactive({
    addressName: '',
    title: '',
    detailTitle: '',
    provinceId: '',
    provinceName: '',
    cityId: '',
    cityName: '',
    detailAddress: '',
    defaultAddress: false,
    districtId: '',
    districtName: '',
    loginLat: 0,
    loginLon: 0,
    labelName: '',
    consigneeName: '',
    mobile: '',
})

// ===== 地图 marker =====
const markers = computed(() => {
    if (!addressInfo.loginLat || !addressInfo.loginLon) return []
    return [{
        id: 1,
        latitude: addressInfo.loginLat,
        longitude: addressInfo.loginLon,
        iconPath: '/static/images/other/map-marker.png',
        width: 32,
        height: 32,
    }]
})

/** 接收地图选点回传: 更新坐标 + 标题地址 */
const handleMapPicked = (chosen) => {
    addressInfo.loginLat = chosen.loginLat
    addressInfo.loginLon = chosen.loginLon
    addressInfo.title = chosen.addressName || ''
    addressInfo.detailTitle = chosen.detailAddress || ''
}

/** 跳转地图选点页 (携带当前经纬度) */
const goMapAddress = () => {
    const location = { lat: addressInfo.loginLat, lng: addressInfo.loginLon, cityName: addressInfo.cityName }
    uni.navigateTo({
        url: `/pages-sub/pages_user/address/mapAddress?locationInfo=${encodeURIComponent(JSON.stringify(location))}`,
    })
}

// ===== 保存 =====
const handleSave = async () => {
    if (!addressInfo.streetMember) return uni.showToast({ title: '请输入门牌号', icon: 'none' })
    if (!addressInfo.consigneeName) return uni.showToast({ title: '请输入联系人', icon: 'none' })
    if (!/^1\d{10}$/.test(addressInfo.mobile)) return uni.showToast({ title: '请输入正确的手机号', icon: 'none' })


    addressInfo.addressName = addressInfo.title + '&&' + addressInfo.streetMember

    try {
        // 调保存接口 (新增 / 编辑统一)
        const res = await saveOrUpdateAddress({ ...addressInfo })
        // 接口可能返回更新后的完整对象, 用返回值优先, 否则用本地 addressInfo
        const saved = res?.data || { ...addressInfo }
        // 更新缓存中的 chosenAddress → 首页自动响应
        addressStore.setChosenAddress(saved)
        uni.showToast({ title: '保存成功', icon: 'success' })
        // 跳回首页
        setTimeout(() => {
            uni.switchTab({ url: '/pages/home/index' })
        }, 800)
    } catch (err) {
        console.warn('保存地址失败:', err)
    }
}

// ===== 删除 (仅编辑模式) =====
const handleDelete = () => {
    uni.showModal({
        title: '提示',
        content: '确定要删除该收货地址吗?',
        confirmColor: '#ff4d2e',
        success: async (res) => {
            if (!res.confirm) return
            try {
                await deleteAddress({ id: addressInfo.id || addressInfo.addressId })
                uni.showToast({ title: '已删除', icon: 'success' })
                setTimeout(() => uni.navigateBack(), 800)
            } catch (err) {
                console.warn('删除地址失败:', err)
            }
        },
    })
}

// ===== onLoad: 解析 mode + addressInfo =====
onLoad(async (options) => {
    // 接收地图选点页回传 (onUnload 时成对移除, 防止重复触发/泄漏)
    uni.$on('selectAddress', handleMapPicked)

    // 0. 拉取标签列表
    try {
        const list = await getAllLabels()
        if (list?.length) tags.value = list
    } catch (e) {
        console.warn('获取标签列表失败:', e)
    }

    // 1. 模式
    mode.value = options?.mode === 'edit' ? 'edit' : 'add'
    uni.setNavigationBarTitle({ title: TITLE_MAP[mode.value] })

    // 2. 编辑模式: 接收 addressInfo 对象
    if (mode.value === 'edit' && options?.addressInfo) {
        try {
            const info = JSON.parse(decodeURIComponent(options.addressInfo))
            // 拷贝已知字段
            Object.assign(addressInfo, info)
            addressInfo.detailTitle = addressInfo.detailAddress.split('&&')[0] || ''
            addressInfo.title = addressInfo.addressName.split('&&')[0] || ''
            addressInfo.streetMember = addressInfo.addressName.split('&&')[1] || ''
        } catch (e) {
            console.warn('解析 addressInfo 失败:', e)
        }
        return
    }

    // 3. 新增模式: 创建新对象, 填定位坐标 / 默认坐标
    try {
        await locateStore.checkPermission()
        if (locateStore.locationPermission) {
            const res = await locateStore.getLocation()
            if (res) {
                addressInfo.loginLat = res.latitude
                addressInfo.loginLon = res.longitude

                // 1. 百度逆地理编码 → 拿 POI 详情 (title / address)
                const payload = await locateStore.reverseGeocodeAddress()
                if (payload?.originalData?.result?.pois?.[0]) {
                    const poi = payload.originalData.result.pois[0]
                    addressInfo.title = poi.name || ''
                    addressInfo.detailTitle = poi.addr || ''
                }

                // 2. /geo/decode → 拿标准省市区 ID/Name
                try {
                    const geoData = await decodeGeo({ lat: res.latitude, lon: res.longitude })
                    if (geoData) Object.assign(addressInfo, geoData)
                } catch (err) {
                    console.warn('/geo/decode 调用失败:', err)
                }
            }
        }
    } catch (e) {
        console.warn('定位失败, 使用默认坐标:', e)
    }
    // 未开启定位权限 or 定位失败 → 默认坐标
    if (!addressInfo.loginLat) {
        addressInfo.loginLat = DEFAULT_LAT
        addressInfo.loginLon = DEFAULT_LON
        addressInfo.defaultAddress = true
    }
})

// 离开页面时移除监听 (与 onLoad 中的 $on 成对)
onUnload(() => uni.$off('selectAddress', handleMapPicked))
</script>

<style scoped>
.root {
    height: 100vh;
    overflow: hidden;
    background: #fff;
}

.map-wrap {
    height: 500rpx;
}

.map {
    width: 100%;
    height: 100%;
}


.addressbox {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 162rpx;
    border-bottom: 1rpx solid #F5F5F5;
}

.addressbox .leftbox {
    margin-right: 48rpx;
    overflow: hidden
}

.leftbox .title {
    font-size: 28rpx;
    color: #111;
    margin-bottom: 10rpx;
}

.leftbox .address {
    font-size: 24rpx;
    color: #666;
}



.addressbox .modify-btn {
    flex-shrink: 0;
    height: 54rpx;
    line-height: 54rpx;
    padding: 0 24rpx;
    font-size: 24rpx;
    border-width: 2rpx;
    border-radius: 32rpx;
    color: #241DC2;
    border: 1rpx solid #241DC2;
}

.noPermission .modify-btn {
    margin: 0 auto;
    width: 600rpx;
}

/* ===== 表单 ===== */
.form-card {
    position: relative;
    z-index: 10;
    margin-top: -50rpx;
    padding: 0 32rpx;
    border-radius: 24rpx;
    background: #fff;
}

.form-item {
    display: flex;
    align-items: center;
}

.label {
    width: 100rpx;
    flex-shrink: 0;
    font-size: 28rpx;
    color: #333;
}

.value {
    flex: 1;
    font-size: 28rpx;
    color: #333;
    /* 微信小程序 input 有最小高度限制 (~64rpx), 用 min-height + line-height */
    min-height: 120rpx;
    line-height: 120rpx;
    border-bottom: 1rpx solid #f0f0f0;
    padding-left: 6rpx;
}

.value.bt {
    border-top: 1rpx solid #f0f0f0;
}

.placeholder {
    color: #bbb;
}

.tag-list {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    min-height: 120rpx;
    line-height: 120rpx;
    align-items: center;
    padding: 16rpx 0 16rpx 6rpx;
}

.tag {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 80rpx;
    height: 56rpx;
    border: 1rpx solid transparent;
    padding: 0 16rpx;
    font-size: 24rpx;
    color: #757575;
    border-radius: 8rpx;
    background-color: #F5F5F5;
}

.tag.active {
    color: #241DC2;
    border-color: #241DC2;
    background-color: #EFF4FE;
}


/* ===== 底部按钮 ===== */
.footer {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding-bottom: 48rpx;
    display: flex;
    flex-direction: column;
    gap: 20rpx;
}

.btn-save,
.btn-del {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    position: relative;
    height: 88rpx;
    margin: 0 64rpx;
    font-size: 28rpx;
    font-weight: 500;
    border-radius: 112rpx;
    color: #fff;
    background-color: #241DC2;
}
</style>
