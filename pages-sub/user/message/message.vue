<template>
    <custom-navbar title="我的消息" />
  <view class="container">
        <view v-if="messageList.length" class="list">
            <view class="item" v-for="item in messageList" :key="item.id" @click="handleClick(item)">
                <view class="image-container" :class="{ noRead: !item.read }">
                    <image class="image" :src="item.logo" mode="aspectFill" />
                </view>
                <view class="text-container">
                    <text class="title">{{ item.noticeTypeDesc }}</text>
                    <text class="time">{{ item.createTimestamp }}</text>
                    <text class="content">{{ item.content }}</text>
                </view>
            </view>
        </view>
        <view v-else class="empty">
            <text>暂无消息</text>
        </view>
    </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getAllNotice, updateNotice } from '@/api/user'

const messageList = ref([])

const handleClick = (item) => {
    // TODO:  跳转订单详情页
    uni.navigateTo({ url: item.url })
    updateNotice(item.id).catch(() => { /* 静默 */ })
}

onShow(async () => {
    messageList.value = await getAllNotice()
})
</script>

<style scoped>
.container {
    min-height: 100vh;
    padding: 32rpx;
    background: #F5F5F5;
}

.empty {
    padding: 200rpx 0;
    text-align: center;
    color: #999;
    font-size: 28rpx;
}

.item {
    display: flex;
    width: 686rpx;
    padding: 24rpx;
    border-radius: 12rpx;
    background: #FFF;
    margin-bottom: 32rpx;
    box-sizing: border-box;
}

.image-container {
    width: 84rpx;
    height: 84rpx;
    margin-right: 24rpx;
    position: relative;
    flex-shrink: 0;
}

.image {
    width: 100%;
    height: 100%;
}

.noRead::after {
    content: '';
    position: absolute;
    top: -6rpx;
    right: -6rpx;
    width: 18rpx;
    height: 18rpx;
    background-color: red;
    border-radius: 50%;
    box-shadow: 0 0 0 2px white;
}

.text-container {
    display: flex;
    flex-direction: column;
    flex: 1;
    font-size: 24rpx;
    font-weight: 400;
    overflow: hidden;
}

.title {
    color: #111A2C;
    font-size: 28rpx;
    font-weight: 500;
    height: 42rpx;
    line-height: 42rpx;
}

.time {
    color: #999;
    margin-bottom: 16rpx;
}

.content {
    color: #999;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
