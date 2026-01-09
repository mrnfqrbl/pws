import 基础容器封装 from "../dom/基础组件.js";
/**
 * 移动端交互处理类
 * @class
 */
class 移动端交互处理 {
    constructor(全局配置对象) {
        this.容器工具 = 全局配置对象.容器工具
        this.计时器 = null;
        this.开始时间 = 0;
        this.长按启动阈值 = 500; // 长按启动阈值，单位毫秒
        this.长按持续阈值 = 500; // 长按持续阈值，单位毫秒
        this.交互项 = null; // 由外部注入业务配置

        // 初始化基础事件屏蔽
        this.初始化基础屏蔽();
        // 绑定核心长按事件
        this.绑定长按事件();
    }

    /**
     * 注入业务配置（由root传入）
     * @param 交互项  业务配置项
     * @returns     无
     */
    设置交互项(交互项) {
        this.交互项 = 交互项;
    }
    /**
     * 初始化基础事件屏蔽
     * @returns     无
     */
    初始化基础屏蔽() {
        // 屏蔽移动端浏览器默认长按事件
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        // 禁用文本选择
        document.addEventListener('selectstart', (e) => e.preventDefault());
    }

    /**
     * 绑定长按事件，并判断是否在目标区域触发
     * @returns     无
     */
    绑定长按事件() {
        // 监听 document 上的 touchstart 事件
        document.addEventListener('touchstart', (e) => {
            const 触发元素 = e.target;
            // 获取当前触摸开始时间
            this.开始时间 = Date.now();
            // 清除之前的计时器
            clearTimeout(this.计时器);

            // 如果目标元素符合条件，开始计时
            if (this.是否是目标元素(触发元素)) {
                this.开始长按判断(触发元素);
            }
            // 防止默认行为
            e.preventDefault();
        });

        // 监听 document 上的 touchend 事件，判断触摸是否在阈值内
        document.addEventListener('touchend', (e) => {
            const 触发元素 = e.target;
            const endTime = Date.now();
            const duration = endTime - this.开始时间;

            // 如果触摸时间小于启动阈值，则取消事件触发
            if (duration < this.长按启动阈值) {
                clearTimeout(this.计时器); // 清除计时器，避免触发长按事件
                console.log('点击操作，不触发长按');
            }
        });

        // 监听 document 上的 touchmove 事件，检测是否移动
        document.addEventListener('touchmove', (e) => {
            clearTimeout(this.计时器); // 移动时清除长按定时器
        });
    }
    /**
     * 开始判断长按是否启动，如果超过启动阈值，开始计时
     * @param 触发元素  触摸事件触发的元素
     * @returns     无
     */
    开始长按判断(触发元素) {
        this.计时器 = setTimeout(() => {
            console.log('长按触发');
            this.开始长按计时(触发元素);
        }, this.长按启动阈值); // 启动阈值后开始计时
    }

    /**
     * 开始判断长按是否超过持续阈值
     * @param 触发元素  触摸事件触发的元素
     * @returns     无
     */
    开始长按计时(触发元素) {
        // 记录当前开始长按时间
        this.计时器 = setTimeout(() => {
            console.log('长按完成');
            if (this.交互项 && typeof this.交互项.处理回调 === 'function') {
                this.交互项.处理回调(触发元素);
            }
            // 触发后清除计时器
            clearTimeout(this.计时器);
        }, this.长按持续阈值); // 持续阈值后触发
    }

    /**
     * 判断触摸事件的目标元素是否匹配目标类
     * @param 元素  触摸事件触发的元素
     * @returns     是否匹配目标类
     */
    是否是目标元素(元素) {
        if (!this.交互项 || !this.交互项.包含类名) return false;
        // 向上查找直到找到包含目标类的父元素
        for (const 类名 of this.交互项.包含类名) {
            const 目标元素 = 元素.closest(`.${类名}`);
            if (目标元素) return true;
        }
        return false;
    }
}

export default 移动端交互处理;