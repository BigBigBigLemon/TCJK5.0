<template>
  <!-- PLUS 卡 + 同城身份 → 开通 PLUS -->
  <template v-if="currentCard === 'PLUS会员' && vipType === 'normal'">
    <view class="bb bb-plus" @click="emit('open-popup', 'PLUS会员')">
      <template v-if="locationPermission">立即开通 ¥{{ plusPrice }}/年</template>
      <template v-else>请开启定位（定位服务未授权）</template>
    </view>
  </template>

  <!-- PLUS 卡 + PLUS 身份 → 升级 VIP -->
  <template v-else-if="currentCard === 'PLUS会员' && vipType === 'plus'">
    <view class="bb bb-upgrade" @click="emit('open-popup', 'VIP会员', true)">
      <template v-if="locationPermission">立即升级 ¥{{ upgradePrice }}/年 <text>原价¥{{ cardPrice }}</text></template>
      <template v-else>请开启定位（定位服务未授权）</template>
    </view>
  </template>

  <!-- VIP 卡 + (同城/PLUS) → 开通 VIP -->
  <template v-else-if="currentCard === 'VIP会员' && (vipType === 'plus' || vipType === 'normal')">
    <view class="bb bb-vip" @click="emit('open-popup', 'VIP会员')">
      <template v-if="locationPermission">立即开通 ¥{{ vipPrice }}/年</template>
      <template v-else>请开启定位（定位服务未授权）</template>
    </view>
  </template>
</template>

<script setup>
defineProps({
  currentCard: { type: String, required: true },
  vipType: { type: String, required: true },
  plusPrice: { type: [Number, String], default: 0 },
  vipPrice: { type: [Number, String], default: 0 },
  upgradePrice: { type: [Number, String], default: 0 },
  cardPrice: { type: [Number, String], default: 0 },
  locationPermission: { type: Boolean, default: false },
})

const emit = defineEmits(['open-popup'])
</script>

<style scoped></style>
