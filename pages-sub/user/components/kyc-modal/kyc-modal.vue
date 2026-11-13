<template>
    <half-sheet :show="show" height="auto" @update:show="emit('update:show', $event)">
        <view class="kyc-panel">
            <view class="kyc-title">完善个人信息</view>
            <view class="kyc-desc">
                尊敬的客户，由于您的充值金额大于等于10000元，依商务部《单用途商业预付款管理办法(实行)》法规，现在需对您的身份进行校验，感谢您的配合!
            </view>
            <view class="kyc-form">
                <view class="kyc-item">
                    <text class="kyc-item-label">姓名</text>
                    <input class="kyc-item-input" v-model="localForm.realName" type="text" placeholder="请输入真实姓名" />
                </view>
                <view class="kyc-item">
                    <text class="kyc-item-label">身份证号码</text>
                    <input class="kyc-item-input" v-model="localForm.identityNumber" type="idcard" maxlength="18"
                        placeholder="请输入18位身份证号" />
                </view>
            </view>
            <button class="kyc-submit" :disabled="!localForm.realName || !localForm.identityNumber"
                @click="handleSubmit">确定</button>
            <view class="kyc-tip">根据国家相关法律法规，请务必真实准确填写，我们将严格保密!</view>
        </view>
    </half-sheet>
</template>

<script setup>
import { reactive, watch } from 'vue'
import HalfSheet from '@/components/half-sheet/half-sheet.vue'

const props = defineProps({
    show: { type: Boolean, default: false }
})

const emit = defineEmits(['update:show', 'submit'])

const localForm = reactive({ realName: '', identityNumber: '' })

const handleSubmit = () => {
    emit('submit', { ...localForm })
}

watch(() => props.show, (val) => {
    if (!val) {
        localForm.realName = ''
        localForm.identityNumber = ''
    }
})
</script>

<style scoped>
.kyc-panel {
    padding: 48rpx 40rpx;
}

.kyc-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #111;
    text-align: center;
}

.kyc-desc {
    margin-top: 32rpx;
    font-size: 28rpx;
    color: #757575;
    line-height: 42rpx;
}

.kyc-form {
    margin-top: 32rpx;
}

.kyc-item {
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 12rpx;
    padding: 0 24rpx;
    height: 94rpx;
}

.kyc-item+.kyc-item {
    margin-top: 16rpx;
}

.kyc-item-label {
    font-size: 28rpx;
    color: #111;
    font-weight: 500;
    margin-right: 16rpx;
    flex-shrink: 0;
}

.kyc-item-input {
    flex: 1;
    font-size: 28rpx;
    color: #111;
}

.kyc-submit {
    margin-top: 40rpx;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 500;
    padding: 0;
    width: 100%;
    background: #241dc2;
    color: #fff;
}

.kyc-submit::after {
    border: none;
}

.kyc-submit:disabled {
    background: #ccc;
}

.kyc-tip {
    font-size: 24rpx;
    color: #999;
    text-align: center;
    margin-top: 16rpx;
    line-height: 36rpx;
}
</style>
