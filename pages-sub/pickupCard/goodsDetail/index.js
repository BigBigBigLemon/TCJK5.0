import store from '../../../store/index';
import { formatProductPrice } from '../../../utils/tools';


/**价格展示逻辑
 * @param product需要处理价格的商品
 * */
export function priceLogic(product) {
    let vipType = store.state.vipType;
	let userInfo = store.state.VIPInfo?.memberSimpleInfoVo || {};

    // 使用公共方法处理价格逻辑
    formatProductPrice(product, vipType, userInfo);

    //开通引导文案和返现文案（goodsDetail特有逻辑）
    if (product.discountTitleJson){
        product.memberopenText = product.discountTitleJson.discountTitle;
        product.cashbackText = product.discountTitleJson.cashbackTitle;
        if (product.memberopenText && product.memberopenText.includes('%s')){
			let memberopenTextStart = product.memberopenText.split('%s')[0]
			let memberopenTextEnd = product.memberopenText.split('%s')[1]
			let memberopenPrice = product.discountTitleJson.price/100
			let memberopenNode = [memberopenTextStart, memberopenPrice, memberopenTextEnd]
			product.memberopenNode = memberopenNode;
		}
		if (product.cashbackText && product.cashbackText.includes('%s')){
            let cashbackTextStart = product.cashbackText.slice(0,product.cashbackText.indexOf('%s'));
            let cashbackTextEnd = product.cashbackText.slice(product.cashbackText.indexOf('%s')+2);
            let cashbackTitleNode = [cashbackTextStart,product.discountTitleJson.cashbackPrice,cashbackTextEnd]
            product.cashbackTitleNode = cashbackTitleNode;
        }
    }
    return product
}
