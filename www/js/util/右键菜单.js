import 基础容器封装 from "../dom/基础组件.js";
/**
 * 右键菜单类
 * @class
 */
class 右键菜单 {
    constructor(全局配置对象) {
        this.容器工具 = 全局配置对象.容器工具
        this.菜单容器 = null; // 复用的菜单容器
        this.禁用滚动函数 = this.生成禁用滚动函数(); // 缓存滚动禁用函数
        this.当前触发元素 = null; // 记录当前右键触发元素
        this.菜单组 = {}; // 由外部注入业务配置

        // 初始化基础容器
        this.初始化菜单容器();
    }

    // 注入业务配置（由root传入）
    设置菜单组(菜单组) {
        this.菜单组 = 菜单组;
    }

    // 初始化菜单容器（仅创建一次，复用）
    初始化菜单容器() {
        if (!this.菜单容器) {
            this.菜单容器 = this.容器工具.创建空容器({ classList: ['右键菜单-容器'] });
            // 设置基础样式
            Object.assign(this.菜单容器.style, {
                position: 'fixed',
                display: 'none',
                zIndex: '9999',
                pointerEvents: 'auto'
            });
            // 绑定菜单容器事件
            this.绑定菜单容器事件();
        }
    }

    // 绑定菜单容器事件（仅一次）
    绑定菜单容器事件() {
        // 鼠标移入：保持滚动禁用
        this.菜单容器.addEventListener('mouseenter', () => {
            if (this.菜单容器.style.display === 'block') {
                document.body.style.overflow = 'hidden';
            }
        });
        // 鼠标移出：恢复滚动（但不隐藏菜单）
        this.菜单容器.addEventListener('mouseleave', () => {
            document.body.style.overflow = '';
        });
        // 点击菜单容器：隐藏菜单
        this.菜单容器.addEventListener('click', (e) => {
            e.stopPropagation();
            setTimeout(() => {
                this.隐藏菜单();
            }, 0);
        });
        //监听单this.菜单容器为空元素不存在任何子元素时隐藏菜单
        this.菜单容器.addEventListener('click', (e) => {
            if (this.菜单容器.children.length === 0) {
                this.隐藏菜单();
            }
        });
    }

        /**
     * 绑定全局事件（对外暴露，由root调用）
     * @returns     无
     */
    绑定全局事件() {
        // 右键事件：核心触发逻辑
        document.addEventListener('contextmenu', (e) => this.处理右键触发(e));
        // 点击空白处隐藏菜单
        document.addEventListener('click', (e) => {
            if (this.菜单容器.style.display === 'block' && !this.菜单容器.contains(e.target)) {
                this.隐藏菜单();
            }
        });
        // 页面卸载：清理资源
        window.addEventListener('unload', () => this.销毁());
    }

        /**
     * 处理右键触发（核心：处理右键触发）
     * @param event  右键事件对象
     * @returns     无
     */
    处理右键触发(event) {
        // 1. 记录当前触发元素
        this.当前触发元素 = event.target;
        // 2. 禁用默认右键菜单
        event.preventDefault();

        // 3. 构建菜单内容
        const 新菜单容器 = this.构建菜单(this.菜单组, event.target);
        if (!新菜单容器 || 新菜单容器.children.length === 0) return;

        // 4. 替换旧容器的内容（保持容器复用）
        this.菜单容器.innerHTML = '';
        while (新菜单容器.firstChild) {
            this.菜单容器.appendChild(新菜单容器.firstChild);
        }
        Object.assign(this.菜单容器.style, {
            position: 'fixed',
            display: 'none',
            zIndex: '9999',
            pointerEvents: 'auto'
        });

        // 5. 计算并设置菜单位置
        this.计算菜单位置(event);

        // 6. 挂载容器（仅第一次触发时挂载）
        if (!document.body.contains(this.菜单容器)) {
            document.body.appendChild(this.菜单容器);
        }

        // 7. 显示菜单 + 禁用滚动
        this.菜单容器.style.display = 'block';
        this.禁用页面滚动();
    }

    /**
     * 构建菜单（根据菜单组和触发元素动态创建菜单）
     * @param 菜单组
     * @param 触发元素
     * @returns {*}
     */
    // 构建菜单，并传递右键触发的元素作为上下文
    构建菜单(菜单组 = {}, 触发元素) {
        // 清空现有的菜单项 - 创建全新的右键菜单容器
        let 右键菜单容器 = this.容器工具.创建空容器({ classList: ['右键菜单-容器'] });
        // 设置基础样式
        Object.assign(右键菜单容器.style, {
            position: 'fixed',
            display: 'none',
            zIndex: '9999',
            pointerEvents: 'auto'
        });

        let 菜单列表 = document.createElement('div');
        this.容器工具.设置元素属性(菜单列表,{
            classList: ['右键菜单-列表']
        })



        右键菜单容器.appendChild(菜单列表);

        // 遍历菜单组并动态创建菜单项
        for (const 菜单组名称 in 菜单组) {
            if (菜单组.hasOwnProperty(菜单组名称)) {
                const 菜单组内容 = 菜单组[菜单组名称];
                const 匹配的父元素 = this.向上寻找目标类的元素(触发元素, 菜单组内容.包含类名);
                if (匹配的父元素) {
                    const 菜单组容器 = document.createElement('div');
                    this.容器工具.设置元素属性(菜单组容器,{
                        classList: ['右键菜单-组', '菜单组-' + 菜单组名称]
                    })



                    // 遍历菜单项并创建
                    const 菜单项列表 = document.createElement('div');
                    for (const 菜单项名称 in 菜单组内容["菜单项"]) {
                        if (菜单组内容["菜单项"].hasOwnProperty(菜单项名称)) {
                            const 菜单项容器 = this.容器工具.构建按钮(菜单项名称)

                            菜单项容器.classList.add('右键菜单-项');

                            // 使用闭包传递触发元素
                            菜单项容器.addEventListener('click', (e) => {
                                e.stopPropagation();
                                菜单组内容["菜单项"][菜单项名称](触发元素);
                                this.隐藏菜单();
                            });

                            菜单项列表.appendChild(菜单项容器);
                        }
                    }
                    菜单组容器.appendChild(菜单项列表);
                    菜单列表.appendChild(菜单组容器);
                }else{
                    console.warn(`未找到包含${菜单组内容.包含类名.join(',')}的元素`)
                    this.隐藏菜单()
                    return null;
                }

            }
        }
        return 右键菜单容器;
    }

    /**
     * 向上寻找目标类的元素（从触发元素开始，逐级向上查找，直到找到包含目标类名的元素或到达文档根）
     * @param 触发元素
     * @param 目标类名列表
     * @returns {*|null}
     */
    向上寻找目标类的元素(触发元素, 目标类名列表) {
        console.log("触发元素:",触发元素)
        if (!触发元素 || !目标类名列表 || 目标类名列表.length === 0) return null;
        let 元素 = 触发元素;
        while (元素 && 元素 !== document.body) {
            if (目标类名列表.some(类名 => 元素.classList?.contains(类名))) {
                return 元素;
            }
            元素 = 元素.parentElement;
        }


        return null;
    }





    /**
     * 计算菜单位置（根据右键触发事件和菜单容器尺寸，动态计算菜单显示位置，确保不超出窗口边界）
     * @param event
     * @returns {*}
     */
    计算菜单位置(event) {
        const 窗口宽 = window.innerWidth;
        const 窗口高 = window.innerHeight;
        const 鼠标X = event.clientX;
        const 鼠标Y = event.clientY;

        // 强制重绘获取菜单真实宽高
        const 临时显示状态 = this.菜单容器.style.display;
        this.菜单容器.style.display = 'block';
        const 菜单宽 = this.菜单容器.offsetWidth;
        const 菜单高 = this.菜单容器.offsetHeight;
        this.菜单容器.style.display = 临时显示状态;

        // 计算右侧空间和下方空间
        const 右侧空间 = 窗口宽 - 鼠标X;
        const 下方空间 = 窗口高 - 鼠标Y;

        let 菜单左 = 鼠标X;
        let 菜单上 = 鼠标Y;

        // 判断右侧是否足够
        if (右侧空间 < 菜单宽 && 下方空间 > 菜单高) {
            // 右侧不足，下方足够：菜单在鼠标下方，右侧贴近边缘
            菜单左 = 窗口宽 - 菜单宽 - 10; // 右侧边缘贴近浏览器
        } else if (右侧空间 < 菜单宽 && 下方空间 < 菜单高) {
            // 右侧不足，下方不足：菜单在鼠标上方，右侧贴近边缘
            菜单上 = 鼠标Y - 菜单高;  // 菜单显示在鼠标上方
            菜单左 = 窗口宽 - 菜单宽 - 10; // 右侧边缘贴近浏览器
        } else if (右侧空间 > 菜单宽 && 下方空间 > 菜单高) {
            // 右侧充足，下方足够：菜单显示在鼠标下方，左侧对齐
            菜单上 = 鼠标Y;
            菜单左 = 鼠标X;
        } else if (右侧空间 > 菜单宽 && 下方空间 < 菜单高) {
            // 右侧充足，下方不足：菜单显示在鼠标上方，左侧对齐
            菜单上 = 鼠标Y - 菜单高;
            菜单左 = 鼠标X;
        }

        // 确保菜单不会超出右边界
        菜单左 = Math.max(10, Math.min(菜单左, 窗口宽 - 菜单宽 - 10));

        // 确保菜单不会超出下边界
        菜单上 = Math.max(10, Math.min(菜单上, 窗口高 - 菜单高 - 10));

        // 设置最终位置
        this.菜单容器.style.left = `${菜单左+3}px`;
        this.菜单容器.style.top = `${菜单上+3}px`;
        this.菜单容器.style.maxWidth = `${窗口宽 - 20}px`;
        this.菜单容器.style.maxHeight = `${窗口高 - 20}px`;





        // 获取触发元素的位置的背景颜色
        const 触发元素 = event.target
        const 触发元素颜色 = window.getComputedStyle(触发元素).backgroundColor;

// 将 RGB 转换为 HEX 格式
        function rgbToHex(rgb) {
            const result = rgb.match(/\d+/g);
            return `#${(
                1 << 24 | (parseInt(result[0]) << 16) | (parseInt(result[1]) << 8) | parseInt(result[2])
            ).toString(16).slice(1).toUpperCase()}`;
        }

// 计算颜色的亮度（使用加权平均法）
        function getLuminance(hex) {
            const r = parseInt(hex.slice(1, 3), 16) / 255;
            const g = parseInt(hex.slice(3, 5), 16) / 255;
            const b = parseInt(hex.slice(5, 7), 16) / 255;
            const a = [r, g, b].map(function(c) {
                return (c <= 0.03928) ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
        }

// 计算两个颜色的对比度（使用 WCAG 2.0 标准）
        function getContrastRatio(hex1, hex2) {
            const luminance1 = getLuminance(hex1);
            const luminance2 = getLuminance(hex2);
            const light = Math.max(luminance1, luminance2);
            const dark = Math.min(luminance1, luminance2);
            return (light + 0.05) / (dark + 0.05);
        }

// 调整颜色的亮度，保持色调相近但提高对比度
        function adjustColor(hex) {
            const luminance = getLuminance(hex);
            let adjustedColor;

            // 如果亮度过低（暗色），增加亮度，反之降低亮度
            if (luminance < 0.5) {
                adjustedColor = lighten(hex, 30); // 增加亮度
            } else {
                adjustedColor = darken(hex, 30); // 减少亮度
            }

            return adjustedColor;
        }

// 通过增加亮度调整颜色
        function lighten(hex, percent) {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);

            const rNew = Math.min(255, r + percent);
            const gNew = Math.min(255, g + percent);
            const bNew = Math.min(255, b + percent);

            return `#${(1 << 24 | (rNew << 16) | (gNew << 8) | bNew).toString(16).slice(1)}`;
        }

// 通过减少亮度调整颜色
        function darken(hex, percent) {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);

            const rNew = Math.max(0, r - percent);
            const gNew = Math.max(0, g - percent);
            const bNew = Math.max(0, b - percent);

            return `#${(1 << 24 | (rNew << 16) | (gNew << 8) | bNew).toString(16).slice(1)}`;
        }

// 获取背景色的 Hex 值
        const 背景颜色Hex = rgbToHex(触发元素颜色);

// 调整原色的亮度，保持色调相近
        let 新颜色 = adjustColor(背景颜色Hex);

// 获取菜单容器的背景色，以确保与其有足够对比
        const 对比度 = getContrastRatio(背景颜色Hex, 新颜色);

// 如果对比度足够高（大于 4.5），则应用新的颜色
        if (对比度 >= 4.5) {
            this.菜单容器.style.backgroundColor = 新颜色;
        } else {
            // 否则，再次调整颜色，或者选择一个明显的对比色
            this.菜单容器.style.backgroundColor = lighten(背景颜色Hex, 50);
        }


    }

    /**
     * 禁用页面滚动（通过监听滚动事件，阻止页面滚动）
     * @returns     无
     */
    禁用页面滚动() {
        document.body.style.overflow = 'hidden';
        document.addEventListener('wheel', this.禁用滚动函数, { passive: false });
    }
    /**
     * 生成禁用滚动函数（用于禁用页面滚动）
     * @returns     无
     */
    生成禁用滚动函数() {
        return (e) => e.preventDefault();
    }

    /**
     * 隐藏菜单（恢复页面滚动，隐藏菜单容器，清空当前触发元素）
     * @returns     无
     */
    隐藏菜单() {
        // 恢复滚动
        document.body.style.overflow = '';
        document.removeEventListener('wheel', this.禁用滚动函数);
        // 隐藏容器
        if (this.菜单容器) {
            this.菜单容器.style.display = 'none';
        }
        //将dom中的菜单容器位置设置到视窗之外
        console.log("隐藏菜单")
        this.菜单容器.style.position = 'absolute';
        this.菜单容器.style.left = '-9999px';
        this.菜单容器.style.top = '-9999px';
        // 清空当前触发元素
        this.当前触发元素 = null;
    }

    /**
     * 销毁（页面卸载时调用，清除事件监听和菜单容器）
     * @returns     无
     */
    销毁() {
        this.隐藏菜单();
        if (this.菜单容器 && this.菜单容器.parentElement) {
            document.body.removeChild(this.菜单容器);
        }
        this.菜单容器 = null;
        this.当前触发元素 = null;
    }
}

export default 右键菜单;