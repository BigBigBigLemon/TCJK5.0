<template>
  <!--
    TencentMap 腾讯地图封装组件 (主包组件, 所有子包可引用)
    ============================================================
    基于 uniapp 原生 <map> 组件二次封装, 统一腾讯地图坐标系 (GCJ02),
    提供基础地图能力 + 多端兼容 + 易用的事件回调

    使用示例:
    ------------------------------------------------------------
    <tencent-map
      :latitude="37.788308"
      :longitude="112.56496"
      :scale="16"
      :markers="markers"
      :show-location="true"
      :enable-locate="true"
      coord-system="gcj02"
      @region-change="onRegionChange"
      @marker-tap="onMarkerTap"
      @map-tap="onMapTap"
      @locate-success="onLocateSuccess"
      @locate-fail="onLocateFail"
    />

    markers 格式 (与 uniapp 原生一致):
    [
      {
        id: 1,
        latitude: 37.788,
        longitude: 112.564,
        title: '标记点标题',
        iconPath: '/static/marker.png',
        width: 32, height: 32,
        callout: { content: '气泡内容', padding: 8 }
      }
    ]

    注意事项:
    1. 腾讯地图坐标系为 GCJ02 (火星坐标)
    2. 微信小程序 map 组件是原生组件, 层级最高, 覆盖需用 cover-view
    3. H5 端需在 manifest.json → H5 → 腾讯地图配置 key
    4. 后端若返回 BD09 百度坐标, 传 coord-system="bd09" 组件自动转 GCJ02
    ============================================================
  -->
  <map
    id="tencentMap"
    class="tencent-map"
    :latitude="displayCenter.latitude"
    :longitude="displayCenter.longitude"
    :scale="scale"
    :markers="convertedMarkers"
    :enable-zoom="enableZoom"
    :enable-scroll="enableScroll"
    :show-location="showLocation"
    @regionchange="handleRegionChange"
    @markertap="handleMarkerTap"
    @callouttap="handleCalloutTap"
    @poitap="handleMapTap"
    @updated="handleUpdated"
  />
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick, getCurrentInstance } from 'vue'
import { bd09ToGcj02 } from '@/utils/coord'

// ==============================================================
// Props
//   所有坐标字段入参遵循 coord-system 指定的坐标系
//   coord-system 默认为 'gcj02' (腾讯地图原生坐标系), 不做转换
//   如果业务数据是百度 BD09, 传 coord-system="bd09" 即可自动转换
// ==============================================================
const props = defineProps({
  /** 地图中心纬度 */
  latitude: { type: Number, default: 37.788308 },
  /** 地图中心经度 */
  longitude: { type: Number, default: 112.56496 },
  /** 缩放级别, 范围 3-20, 默认 16 */
  scale: { type: Number, default: 16 },
  /** 标记点数组, 格式同 uniapp 原生 markers */
  markers: { type: Array, default: () => [] },
  /** 是否显示定位点蓝点 */
  showLocation: { type: Boolean, default: false },
  /** 是否允许用户手势缩放 */
  enableZoom: { type: Boolean, default: true },
  /** 是否允许用户手势拖拽 */
  enableScroll: { type: Boolean, default: true },
  /**
   * 输入坐标系:
   *   'gcj02' — 默认, 腾讯地图原生坐标系, 不转换
   *   'bd09'  — 百度坐标, 组件内部自动转 GCJ02
   */
  coordSystem: { type: String, default: 'gcj02', validator: (v) => ['gcj02', 'bd09'].includes(v) },
  /** 是否自动获取定位 (mounted 后调 uni.getLocation, 触发 locate-success/fail) */
  enableLocate: { type: Boolean, default: false },
})

// ==============================================================
// Emits —— 所有回调坐标统一输出为 GCJ02
// ==============================================================
const emit = defineEmits([
  'region-change',  // { phase, center, scale, region, causedBy }
  'marker-tap',     // { markerId, latitude, longitude }
  'callout-tap',    // { markerId }
  'map-tap',        // { latitude, longitude }
  'updated',        // 地图渲染完成
  'locate-success', // { latitude, longitude, accuracy, ... }
  'locate-fail',    // (error)
])

// ==============================================================
// 坐标转换 —— 复用项目已有 bd09ToGcj02
//   gcj02 (默认) 直接透传, bd09 则批量转 markers 和中心坐标
// ==============================================================
const convertMarkers = (markers) => {
  if (!markers?.length || props.coordSystem !== 'bd09') return markers
  return markers.map((m) => {
    const c = bd09ToGcj02(m.longitude, m.latitude)
    return { ...m, latitude: c.lat, longitude: c.lng }
  })
}

// ==============================================================
// 本地响应式 center (支持 moveTo 内部移动 + props 变化同步)
// ==============================================================
const displayCenter = ref({
  latitude: props.latitude,
  longitude: props.longitude,
})

// markers 经 coord-system 转换后给 map 组件用
const convertedMarkers = computed(() => convertMarkers(props.markers))

// props 变化 → 同步到 displayCenter, coord-system=bd09 时顺带转换
watch(
  () => [props.latitude, props.longitude],
  ([lat, lng]) => {
    if (props.coordSystem === 'bd09') {
      const c = bd09ToGcj02(lng, lat)
      displayCenter.value.latitude = c.lat
      displayCenter.value.longitude = c.lng
    } else {
      displayCenter.value.latitude = lat
      displayCenter.value.longitude = lng
    }
  },
  { immediate: true }
)

// ==============================================================
// MapContext —— uni.createMapContext, 各端都支持
// ==============================================================
let mapContext = null
const contextReady = ref(false)
const instance = getCurrentInstance()

const initMapContext = () => {
  try {
    // mp-weixin: 地图在自定义组件内, 必须传组件实例, 否则 getCenterLocation 等找不到节点
    mapContext = uni.createMapContext('tencentMap', instance?.proxy)
    contextReady.value = true
  } catch (e) {
    console.warn('[TencentMap] createMapContext failed:', e)
  }
}

// ==============================================================
// 事件处理 —— 统一 polyfill 不同平台事件名/参数差异
// ==============================================================
const handleRegionChange = (e) => {
  emit('region-change', {
    phase: e.type || e.causedBy || 'begin',
    center: e.detail?.center || null,
    scale: e.detail?.scale || props.scale,
    region: e.detail?.region || null,
    causedBy: e.causedBy || '',
  })
}

const handleMarkerTap = (e) => {
  emit('marker-tap', {
    markerId: e.markerId ?? e.detail?.markerId,
    latitude: e.latitude ?? e.detail?.latitude,
    longitude: e.longitude ?? e.detail?.longitude,
  })
}

const handleCalloutTap = (e) => {
  emit('callout-tap', { markerId: e.markerId ?? e.detail?.markerId })
}

const handleMapTap = (e) => {
  emit('map-tap', {
    latitude: e.latitude ?? e.detail?.latitude,
    longitude: e.longitude ?? e.detail?.longitude,
  })
}

const handleUpdated = (e) => {
  emit('updated', e)
  if (!contextReady.value) initMapContext()
}

// ==============================================================
// 自动定位 —— 调 uni.getLocation, 默认 type='gcj02' 即腾讯地图坐标系
// ==============================================================
const doLocate = () => {
  uni.getLocation({
    type: 'gcj02',
    isHighAccuracy: true,
    success: (res) => {
      emit('locate-success', {
        latitude: res.latitude, longitude: res.longitude,
        accuracy: res.accuracy, speed: res.speed, altitude: res.altitude,
      })
    },
    fail: (err) => emit('locate-fail', err),
  })
}

// ==============================================================
// 对外暴露方法 (通过 ref 调用)
//   const mapRef = ref()
//   mapRef.value.moveTo(112.564, 37.788)
//   mapRef.value.getCenter(cb)
//   mapRef.value.fitToMarkers(markers)
// ==============================================================

const moveTo = (lng, lat) => {
  if (props.coordSystem === 'bd09') {
    const c = bd09ToGcj02(lng, lat)
    displayCenter.value.latitude = c.lat
    displayCenter.value.longitude = c.lng
  } else {
    displayCenter.value.latitude = lat
    displayCenter.value.longitude = lng
  }
}

const getCenter = (callback) => {
  const tryGet = () => {
    if (!contextReady.value) { callback?.(null); return }
    mapContext?.getCenterLocation({
      success: (res) => callback?.({ latitude: res.latitude, longitude: res.longitude }),
      fail: () => callback?.(null),
    })
  }
  if (contextReady.value) tryGet()
  else nextTick(tryGet)
}

const fitToMarkers = (points, padding = 40) => {
  if (!points?.length) return
  // coord-system=bd09 时批量转换为 GCJ02 再传给原生 API
  const finalPoints = props.coordSystem === 'bd09'
    ? points.map((p) => {
        const c = bd09ToGcj02(p.longitude, p.latitude)
        return { ...p, latitude: c.lat, longitude: c.lng }
      })
    : points

  // 计算 bbox, 用于手动扩展边距 (微信原生 includePoints 的 padding 多数版本不生效)
  let minLng = Infinity, maxLng = -Infinity
  let minLat = Infinity, maxLat = -Infinity
  finalPoints.forEach((p) => {
    minLng = Math.min(minLng, p.longitude)
    maxLng = Math.max(maxLng, p.longitude)
    minLat = Math.min(minLat, p.latitude)
    maxLat = Math.max(maxLat, p.latitude)
  })

  // 扩展 bbox —— 边距取经纬度跨度的 paddingRatio 比例
  // padding 原意为像素 (默认 40px), 这里转成相对比例约 8%
  const ratio = padding / 500
  const lngSpan = Math.max(maxLng - minLng, 0.0001)
  const latSpan = Math.max(maxLat - minLat, 0.0001)
  const lngPad = lngSpan * ratio
  const latPad = latSpan * ratio
  const paddedCorners = [
    { latitude: minLat - latPad, longitude: minLng - lngPad },
    { latitude: minLat - latPad, longitude: maxLng + lngPad },
    { latitude: maxLat + latPad, longitude: minLng - lngPad },
    { latitude: maxLat + latPad, longitude: maxLng + lngPad },
  ]

  const tryFit = () => {
    if (!contextReady.value || !mapContext?.includePoints) return
    // 扩展后的 bbox 四角作为虚拟点, includePoints 会自动把所有点纳入视野中心
    mapContext.includePoints({ points: [...finalPoints, ...paddedCorners] })
  }
  if (contextReady.value) tryFit()
  else nextTick(tryFit)
}

defineExpose({ moveTo, getCenter, getScale: () => props.scale, fitToMarkers, doLocate })

// ==============================================================
// 生命周期
// ==============================================================
onMounted(() => {
  nextTick(() => {
    initMapContext()
    if (props.enableLocate) doLocate()
  })
})
onUnmounted(() => {
  mapContext = null
  contextReady.value = false
})
</script>

<style scoped>
.tencent-map {
  width: 100%;
  height: 100%;
  min-height: 400rpx;
  display: block;
}
</style>
