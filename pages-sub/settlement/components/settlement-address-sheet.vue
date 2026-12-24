<template>
  <half-sheet v-model:show="visible" :title="''" :show-close="false" max-height="85vh">
    <view class="st-popup-close" @click="visible = false">
      <uni-icons type="closeempty" size="36" color="#111"></uni-icons>
    </view>
    <text class="st-popup-title">选择地址</text>

    <scroll-view scroll-y type="list" class="addr-list">
      <view
        class="addr-child"
        v-for="item in addressList"
        :key="item.id"
        @click="handleSelect(item)"
      >
        <view class="st-checkbox st-checkbox--large addr-check" :class="item.id === currentId ? 'st-checkbox--checked' : ''"></view>
        <view class="addr-info">
          <view class="addr-head">
            <text class="addr-tag" v-if="item.labelName">{{ item.labelName }}</text>
            <text class="addr-name">{{ formatAddressFull(item.addressName) }}</text>
          </view>
          <text class="addr-userinfo">{{ item.consigneeName }}&ensp;{{ item.consigneeMobile || item.mobile }}</text>
        </view>
        <view class="addr-edit" @click.stop="handleEdit(item)"></view>
      </view>
      <empty-data v-if="!addressList.length" first-line="暂无收货地址" />
    </scroll-view>

    <text class="addtext" @click="handleAdd">新建收货地址</text>
    <view class="st-btn-view">
      <view class="st-btn" @click="handleLocate">使用当前定位</view>
    </view>
  </half-sheet>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useAddressStore, useLocateStore } from '@/store'
import { navigate } from '@/utils'
import { formatAddressFull } from '../helpers'

/** 收货地址选择弹层 (复用旧 selectAddress.vue 视觉) */
const props = defineProps({
  show: { type: Boolean, default: false },
  currentId: { type: [Number, String], default: '' },
})
const emit = defineEmits(['update:show', 'select'])
const addressStore = useAddressStore()
const locateStore = useLocateStore()

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val),
})
const addressList = ref([])

watch(() => props.show, async (val) => {
  if (val) addressList.value = await addressStore.fetchAddressList()
})

const handleSelect = (item) => {
  emit('select', {
    ...item,
    loginLat: item.loginLat,
    loginLon: item.loginLon,
  })
  visible.value = false
}

const handleEdit = (item) => {
  navigate(`/pages-sub/user/address/editAddress?addressDetail=${encodeURIComponent(JSON.stringify(item))}`)
}

const handleAdd = () => {
  visible.value = false
  navigate('/pages-sub/user/address/editAddress')
}

const handleLocate = () => {
  const bm = locateStore.bMapLocation || {}
  emit('select', {
    addressName: locateStore.currentAddress || '',
    detailAddress: '',
    loginLat: bm.lat,
    loginLon: bm.lng,
    systemDefault: false,
  })
  visible.value = false
}
</script>

<style scoped>
.addr-list {
  max-height: 750rpx;
  padding: 0 32rpx;
  background-color: #fff;
  border-radius: 12rpx;
}
.addr-child {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #f5f5f5;
  padding: 32rpx 0;
}
.addr-check {
  margin-right: 16rpx;
}
.addr-info {
  flex: 1;
  margin-right: 28rpx;
  overflow: hidden;
}
.addr-head {
  display: flex;
  align-items: center;
  height: 42rpx;
}
.addr-tag {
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
.addr-name {
  line-height: 42rpx;
  font-size: 28rpx;
  font-weight: 500;
  color: #111;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.addr-userinfo {
  display: block;
  margin-top: 8rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #757575;
}
.addr-edit {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 80rpx;
  margin-right: -10rpx;
  background-image: url('https://tcjk-dev.oss-cn-beijing.aliyuncs.com/wxa4.0/takeout/icon-edit.png');
  background-position: center;
  background-size: 32rpx 32rpx;
  background-repeat: no-repeat;
}
.addtext {
  display: flex;
  align-items: center;
  width: fit-content;
  padding: 10rpx 40rpx;
  margin: 6rpx auto 0;
  font-size: 24rpx;
  color: #757575;
}
</style>
