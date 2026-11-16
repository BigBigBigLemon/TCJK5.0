/**
 * 会员类型 / 业务模式 —— 全局常量
 * 供 index.vue、VipCardSwiper、VipGiftBag、VipBottomBtn 等组件统一 import
 */

// ========== 底层 type 常量 (后端返回 / swiper 卡片 type 字段) ==========
export const TYPE = {
  NORMAL: 'NORMAL_MEMBER',
  PAID: 'PAID_MEMBER',              // PLUS
  VIP: 'VIP_MEMBER',
  FRANCHISEE: 'FRANCHISEE_MEMBER', // 付费会员 (与 VIP_MEMBER 样式一致)
  SVIP: 'SVIP_MEMBER',
}

// 哪些 type 归为 VIP 族 (VipGiftBag / VipBottomBtn 里 switch 会合并处理)
export const VIP_FAMILY = [TYPE.VIP, TYPE.FRANCHISEE]

// ========== 业务模式 (上层语义, MODES) ==========
// 仅用于 index.vue 内部 MODE_CONFIG 查表, 属于 UI 语义, 不与 TYPE 混用
export const MODES = {
  PLUS_UPGRADE_VIP: 'plus-upgrade-vip',
  PLUS: 'plus',
  VIP: 'vip',
  SVIP: 'svip',
  NONE: '',
}

// ========== 权益展示规则 (按用户已有身份决定) ==========
// key = 后端原始 TYPE 值, value = 该身份能看到哪些卡片 type
// 设计意图: 非 SVIP 用户不展示 SVIP 卡片; 只有 SVIP 用户只展示 SVIP 卡片
export const EQUITY_DISPLAY = {
  [TYPE.NORMAL]:     [TYPE.NORMAL, TYPE.PAID, TYPE.VIP, TYPE.FRANCHISEE],
  [TYPE.PAID]:       [TYPE.PAID, TYPE.VIP, TYPE.FRANCHISEE],
  [TYPE.VIP]:        [TYPE.VIP, TYPE.FRANCHISEE],
  [TYPE.FRANCHISEE]: [TYPE.VIP, TYPE.FRANCHISEE],
  [TYPE.SVIP]:       [TYPE.SVIP],
}

// ========== type → mode 映射 ==========
// 仅 PLUS_UPGRADE_VIP 这种跨 type 场景需要, 其余直接 type=== 即可
export const typeToMode = (type) => {
  if (type === TYPE.PAID) return MODES.PLUS
  if (VIP_FAMILY.includes(type)) return MODES.VIP
  if (type === TYPE.SVIP) return MODES.SVIP
  return MODES.NONE
}
