# PublicDialog 公共弹框

单例模式的全局弹框组件，支持图标、单/双按钮、镂空样式。

## 特性

- 单例：`reactive state` 全局唯一，无 EventBus、无 store 注册
- Promise 化：`dialog.confirm()` 直接 `await` 按钮结果
- 图标：内置成功 / 失败图标（使用 `static/images/icons/`）
- 按钮样式：`plain=true` 镂空、`plain=false` 实心

## 文件

```
components/dialog-public/dialog-public.vue   ← 组件（消费全局 state）
utils/dialog.js                              ← 单例控制模块（唯一状态源）
```

## 快速用法

```vue
<!-- 每个页面模板根节点放一次即可 -->
<template>
  <view>
    <!-- 页面内容 -->
    <dialog-public />
  </view>
</template>

<script setup>
import { dialog } from '@/utils/dialog'

// 确认框
const r = await dialog.confirm('确定删除？', '提示')
if (r === 'confirm') { /* ... */ }

// 普通提示
dialog.alert('操作完成')

// 成功 / 失败（带图标）
dialog.success('支付成功')
dialog.fail('支付密码错误')
</script>
```

## API

### 便捷方法

| 方法 | 说明 | 默认按钮 |
|------|------|---------|
| `dialog.alert(content, title)` | 单按钮提示 | `[确定]` |
| `dialog.confirm(content, title)` | 双按钮确认 | `[取消(镂空), 确定(实心)]` |
| `dialog.success(content, title)` | 成功提示 + 图标 | `[确定]` |
| `dialog.fail(content, title)` | 失败提示 + 图标 | `[确定]` |
| `dialog.hide()` | 关闭弹框 | — |

所有方法返回 `Promise`，点击按钮后 resolve `btn.action ?? btn.text`。

### 完整配置 `dialog.show(options)`

```javascript
dialog.show({
  title: '标题',                // string，可选
  content: '内容',              // string，可选
  icon: 'success',              // 'success' | 'fail' | ''，可选
  onMask: false,                // 点击蒙层是否关闭，默认 true
  buttons: [                    // 默认 [{ text: '确定' }]
    {
      text: '取消',             // 按钮文字
      plain: true,              // true=镂空, false=实心（默认实心）
      action: 'cancel',         // Promise resolve 值，默认取 text
      onClick: () => {          // 点击回调
        // return false 可阻止自动关闭
      }
    },
    { text: '确定', action: 'confirm' }
  ]
})
```

## 按钮样式规则

| `btn.plain` | 样式 | 使用场景 |
|-------------|------|---------|
| `true` | 镂空（白底 + 蓝边 + 蓝字） | 取消、次要操作 |
| `false` | 实心（蓝底 + 白字） | 确定、主要操作（默认） |

## 原理

```
utils/dialog.js
  └─ export const state = reactive({ show, title, content, icon, buttons, onMask })
  └─ export const dialog = { show, hide, alert, confirm, success, fail }

components/dialog-public/dialog-public.vue
  └─ import { state, dialog } from '@/utils/dialog'
  └─ v-if="state.show"  →  渲染 / 事件处理
```

单页面、单 `reactive` 对象、无依赖注入、无全局注册。调用方只接触 `dialog.js`，组件只接触 `dialog.js`，两边解耦。
