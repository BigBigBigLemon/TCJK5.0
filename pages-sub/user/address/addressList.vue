<template>
    <custom-navbar title="我的收货地址" />
    <view class="root">
        <!-- 空态 -->
        <view v-if="!displayList.length" class="empty-wrap">
            <empty-data img-url="wxa4.0/noData3.png" first-line="暂无收货地址" />
        </view>

        <template v-else>
            <uni-swipe-action>
                <view class="address-list" :class="{ 'has-tips': unavailableList.length }">
                    <!-- 不可用地址前置提示 -->
                    <view v-if="unavailableList.length" class="tips">以下地址超出配送范围</view>

                    <uni-swipe-action-item v-for="item in displayList" :key="item.id">
                        <view class="address-child" :class="{ unavailable: !item.isAvailable }"
                            @click="item.isAvailable && chooseAddress(item)">
                            <view class="address-child-leftbox">
                                <view class="header">
                                    <text v-if="item.labelName" class="tag">{{ item.labelName }}</text>
                                    <text class="address">{{ formatAddressName(item.addressName) }}</text>
                                </view>
                                <text class="userinfo">{{ item.consigneeName }}&ensp;{{ item.mobile }}</text>
                            </view>
                            <view class="icon-edit" @click.stop="goEdit(item)"></view>
                        </view>
                        <template #right>
                            <text class="btn-del" @click.stop="handleDelete(item)">删除</text>
                        </template>
                    </uni-swipe-action-item>
                </view>
            </uni-swipe-action>
        </template>

        <!-- 新建按钮 -->
        <view class="btn-add" @click="goAdd">新建收货地址</view>
    </view>
</template>

<script setup>
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAddressStore } from '@/store/address'

const addressStore = useAddressStore()

// ====== 地址列表 ======
const addressList = computed(() => addressStore.addressList || [])

// ====== 可用 / 不可用 分组 ======
const availableList = computed(() => addressList.value.filter((i) => i.isAvailable !== false))
const unavailableList = computed(() => addressList.value.filter((i) => i.isAvailable === false))

// ====== 渲染列表: 可用优先, 不可用在末, 统一遍历 ======
const displayList = computed(() => [...availableList.value, ...unavailableList.value])

/** addressName: "POI && 门牌号" → 只展示 && 之前的部分 */
const formatAddressName = (addressName) => addressName?.split('&&')[0] || ''

/** 选择可用地址 → 写入缓存 → 返回上一页 */
const chooseAddress = (item) => {
    addressStore.setChosenAddress(item)
    uni.navigateBack()
}

/** 跳转编辑 */
const goEdit = (item) => {
    const url = `/pages-sub/user/address/editAddress?mode=edit&addressInfo=${encodeURIComponent(JSON.stringify(item))}`
    uni.navigateTo({ url })
}

/** 跳转新增 */
const goAdd = () => uni.navigateTo({ url: '/pages-sub/user/address/editAddress?mode=add' })

/** 删除 */
const handleDelete = (item) => {
    uni.showModal({
        title: '提示',
        content: '是否确定删除该地址?',
        success: async (res) => {
            if (!res.confirm) return
            try {
                await addressStore.removeAddress({ id: item.id })
                uni.showToast({ title: '已删除', icon: 'success' })
            } catch (err) {
                console.warn('删除地址失败:', err)
            }
        },
    })
}

/** onShow: 每次进入刷新列表 */
onShow(async () => {
    try {
        await addressStore.fetchAddressList()
    } catch (err) {
        console.warn('获取地址列表失败:', err)
    }
})
</script>

<style scoped>
.root {
    padding: 32rpx 32rpx 160rpx;
    background-color: #f5f5f5;
}

.empty-wrap {
    min-height: 80vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.btn-add {
    position: fixed;
    bottom: 50rpx;
    right: 64rpx;
    left: 64rpx;
    height: 88rpx;
    font-size: 28rpx;
    font-weight: 500;
    border-radius: 112rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    margin: 0;
    color: #fff;
    background-color: #241DC2;
}

.unavailable {
    opacity: 0.5;
}

/* ------------------------------ 地址列表 ------------------------------ */
.address-list {
    padding-left: 32rpx;
    background-color: #fff;
    border-radius: 12rpx;
}

/* 不可用地址存在时, 前置提示 */
.address-list .tips {
    padding: 20rpx 0;
    font-size: 30rpx;
    font-weight: 600;
    border-bottom: 1rpx solid #f5f5f5;
}

/* 单个地址项 */
.address-child {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1rpx solid #f5f5f5;
    padding: 32rpx 0;
}

/* 左边信息区 */
.address-child-leftbox {
    flex: 1;
    margin-right: 28rpx;
    overflow: hidden;
}

.header {
    display: flex;
    align-items: center;
    height: 42rpx;
}

.header .tag {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 32rpx;
    padding: 0 12rpx;
    margin-right: 8rpx;
    font-size: 20rpx;
    color: #fff;
    background-color: #241dc2;
    border-radius: 24rpx 12rpx 2rpx 24rpx;
}

.header .address {
    line-height: 42rpx;
    font-size: 28rpx;
    font-weight: 500;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}

.userinfo {
    display: block;
    margin-top: 8rpx;
    line-height: 36rpx;
    font-size: 24rpx;
    color: #757575;
}

/* 编辑图标 */
.address-child .icon-edit {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 52rpx;
    height: 80rpx;
    margin-right: 20rpx;
}

.address-child .icon-edit::after {
    content: '';
    width: 32rpx;
    height: 32rpx;
    background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/icon-edit.png') center;
    background-size: 100%;
}

/* 右滑删除按钮 */
.address-list .btn-del {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 136rpx;
    height: 100%;
    margin-left: 32rpx;
    font-size: 0;
    background-color: #ff1b1b;
    border-radius: 0 12rpx 12rpx 0;
}

.address-list .btn-del::after {
    content: '';
    width: 32rpx;
    height: 32rpx;
    background: url('https://tcjk-pro.oss-cn-beijing.aliyuncs.com/wxa4.0/other/delete.png') center;
    background-size: 100%;
}
</style>
