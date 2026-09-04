# CustomNavbar 自定义导航栏

基于微信胶囊按钮动态计算的高性能顶部导航栏组件。

## 特性

- 单例缓存：整个 App 只计算一次导航栏尺寸
- 条件编译：微信端用 `getWindowInfoSync`，其他端自动降级
- 可配置：标题、搜索框、返回按钮、右侧 slot

## 依赖

- `@/utils/nav.js` — 导航栏尺寸计算工具（自动缓存）

## 用法

```vue
<template>
  <view>
    <!-- 基础标题 -->
    <custom-navbar title="订单详情" @back="onBack" />

    <!-- 搜索框 -->
    <custom-navbar
      :show-back="false"
      :show-search="true"
      search-placeholder="搜索商品"
      @search="goSearch"
    />

    <!-- 右侧自定义 -->
    <custom-navbar title="商品详情" @back="onBack">
      <template #right>
        <text class="share" @tap="onShare">分享</text>
      </template>
    </custom-navbar>
  </view>
</template>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | String | `''` | 导航标题文字（默认 slot 优先） |
| `showBack` | Boolean | `true` | 是否显示返回按钮 |
| `showSearch` | Boolean | `false` | 是否显示搜索框（替代标题） |
| `searchPlaceholder` | String | `'搜索'` | 搜索框占位文字 |

## Events

| 事件 | 说明 |
|------|------|
| `@back` | 返回按钮点击，父组件自行处理跳转 |
| `@search` | 搜索框点击 |

## Slots

| 名称 | 说明 |
|------|------|
| default | 自定义标题内容（优先于 `title` prop） |
| `right` | 胶囊左侧的自定义区域 |

## pages.json 配置

使用自定义导航的页面需隐藏原生导航栏：

```jsonc
{
  "path": "pages/order/detail",
  "style": {
    "navigationStyle": "custom"
  }
}
```

否则会出现两层导航栏叠加。tabBar 页面通常不需要自定义。

## 工具函数

页面内可直接使用 `getNavInfo()` 获取导航尺寸：

```javascript
import { getNavInfo } from '@/utils/nav'

const nav = getNavInfo()
nav.statusBarHeight   // 状态栏高度
nav.navigationBarHeight // 导航栏内容区高度
nav.navHeight          // 总高度 = 状态栏 + 导航栏
nav.menuAvoidWidth     // 胶囊到屏幕左边的距离（右侧避让宽度）
nav.windowWidth        // 屏幕宽度
nav.windowHeight       // 屏幕高度
nav.scrollHeight()     // scroll-view 可用高度（自动减去 nav）
```

首次调用后结果被缓存，如需刷新（如横竖屏切换）可调用 `clearNavCache()`。
