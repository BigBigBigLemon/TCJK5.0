<template>
    <view class="modal-mask bottom-sheet" v-if="show" @click="handleClose">
        <view class="modal-content" @click.stop>
            <view class="modal-title">完善个人信息</view>
            <view class="modal-body">
                尊敬的客户，由于您的充值金额大于等于10000元，依商务部《单用途商业预付款管理办法(实行)》法规，现在需对您的身份进行校验，感谢您的配合!
            </view>
            <view class="kyc-form">
                <view class="kyc-item">
                    <text class="kyc-item-label">姓名</text>
                    <input class="kyc-item-input" v-model="localForm.name" type="text" placeholder="请输入真实姓名" />
                </view>
                <view class="kyc-item">
                    <text class="kyc-item-label">身份证号码</text>
                    <input class="kyc-item-input" v-model="localForm.idCard" type="idcard" maxlength="18"
                        placeholder="请输入18位身份证号" />
                </view>
            </view>
            <view class="modal-btns single">
                <button class="modal-btns-btn" :disabled="!localForm.name || !localForm.idCard"
                    @click="handleSubmit">确定</button>
            </view>
            <view class="kyc-tip">根据国家相关法律法规，请务必真实准确填写，我们将严格保密!</view>
        </view>
    </view>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
    show: { type: Boolean, default: false }
})

const emit = defineEmits(['update:show', 'submit'])

const localForm = reactive({ name: '', idCard: '' })

const handleClose = () => {
    emit('update:show', false)
}

const handleSubmit = () => {
    emit('submit', { ...localForm })
}

watch(() => props.show, (val) => {
    if (!val) {
        localForm.name = ''
        localForm.idCard = ''
    }
})
</script>

<style scoped>
.modal-mask {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-mask.bottom-sheet {
    align-items: flex-end;
}

.modal-content {
    width: 600rpx;
    background: #fff;
    border-radius: 32rpx;
    padding: 48rpx 40rpx;
    box-sizing: border-box;
}

.modal-mask.bottom-sheet .modal-content {
    width: 100%;
    border-radius: 32rpx 32rpx 0 0;
    padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
}

.modal-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #111;
    text-align: center;
    margin-bottom: 32rpx;
}

.modal-body {
    font-size: 28rpx;
    color: #757575;
    text-align: center;
    line-height: 42rpx;
}

.modal-mask.bottom-sheet .modal-body {
    text-align: left;
}

.modal-btns.single {
    display: block;
    margin-top: 40rpx;
}

.modal-btns-btn {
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

.modal-btns-btn::after {
    border: none;
}

.modal-btns-btn:disabled {
    background: #ccc;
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

.kyc-tip {
    font-size: 24rpx;
    color: #999;
    text-align: center;
    margin-top: 16rpx;
    line-height: 36rpx;
}
</style>
