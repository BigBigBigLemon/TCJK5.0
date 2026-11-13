<template>
    <HalfSheet :show="show" height="auto" @update:show="emit('update:show', $event)">
        <view class="freeze-panel">
            <view class="freeze-title">冻结规则</view>
            <view class="freeze-section-title">冻结金额规则</view>
            <view class="freeze-section-body">{{ frozenRule?.shortDescription || '' }}</view>
            <template v-if="frozenRule?.descriptions?.length">
                <view class="freeze-section-title">冻结金额说明</view>
                <view class="freeze-section-body" v-for="(item, i) in frozenRule.descriptions" :key="i">
                    {{ i + 1 }}. {{ item }}
                </view>
            </template>
        </view>
    </HalfSheet>
</template>

<script setup>
import HalfSheet from '@/components/half-sheet/half-sheet.vue'

const props = defineProps({
    show: { type: Boolean, default: false },
    frozenRule: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['update:show'])
</script>

<style scoped>
.freeze-panel {
    padding: 48rpx 40rpx;
}

.freeze-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #111;
    text-align: center;
    margin-bottom: 32rpx;
}

.freeze-section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #111;
    text-align: left;
    padding: 16rpx 0;
}

.freeze-section-body {
    font-size: 28rpx;
    color: #757575;
    text-align: left;
    line-height: 42rpx;
}
</style>
