// 首页 type → 组件 映射表
// 新增模块类型只需: 1) 在 components/ 下建组件, 2) 这里加一行, 主模板零改动
import HomeInterval from './components/HomeInterval.vue'
import HomeTitleBar from './components/HomeTitleBar.vue'
import HomeSlideAdvertisement from './components/HomeSlideAdvertisement.vue'
import HomeKVPlate from './components/HomeKVPlate.vue'
import HomeTodayPush from './components/HomeTodayPush.vue'
import HomeClassGoods from './components/HomeClassGoods.vue'
import HomeList from './components/HomeList.vue'
import HomeFlipEffect from './components/HomeFlipEffect.vue'
import HomeChannel from './components/HomeChannel.vue'
import HomeMultiImageElastic from './components/HomeMultiImageElastic.vue'

const homeModules = {
  Interval: HomeInterval,
  TitleBar: HomeTitleBar,
  SlideAdvertisement: HomeSlideAdvertisement,
  KVPlate: HomeKVPlate,
  TodayPush: HomeTodayPush,
  ClassGoods: HomeClassGoods,
  List: HomeList,
  FlipEffect: HomeFlipEffect,
  Channel: HomeChannel,
  MultiImageElastic: HomeMultiImageElastic,
}

export default homeModules
