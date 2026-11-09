/**
 * 会员类型 / 业务模式 —— 全局常量
 * 供 index.vue、VipCardSwiper、VipGiftBag、VipBottomBtn 等组件统一 import
 */

// ========== 底层 type 常量 (后端返回 / swiper 卡片 type 字段) ==========
export const TYPE = {
  NORMAL: 'NORMAL_MEMBER',
  PAID: 'PAID_MEMBER',           // PLUS
  VIP: 'VIP_MEMBER',
  FRANCHISEE: 'FRANCHISEE_MEMBER', // 加盟商 (等价 VIP)
  SVIP: 'SVIP_MEMBER',
}

// 哪些 type 归为 VIP 族 (VipGiftBag / VipBottomBtn 里 switch 会合并处理)
export const VIP_FAMILY = [TYPE.VIP, TYPE.FRANCHISEE]

// ========== 业务模式 (上层语义, MODES) ==========
export const MODES = {
  PLUS_UPGRADE_VIP: 'plus-upgrade-vip',
  PLUS: 'plus',
  VIP: 'vip',
  SVIP: 'svip',
  NONE: '',
}

// ========== 权益切片 (按用户已有身份 vipType 决定) ==========
// key 与 userStore.vipType 对应: normal / plus / vip / fvip / svip
export const EQUITY_SLICE = {
  normal: [0, 3],
  plus:   [1, 3],
  vip:    [2, 3],
  fvip:   [2, 3],
  svip:   [3, 4],
}

// ========== type → mode 映射 ==========
// VipGiftBag / VipBottomBtn / index.vue 多处需要把底层 type 归为业务 mode
export const typeToMode = (type) => {
  if (type === TYPE.PAID) return MODES.PLUS
  if (VIP_FAMILY.includes(type)) return MODES.VIP
  if (type === TYPE.SVIP) return MODES.SVIP
  return MODES.NONE
}
