import 根页面 from "./page/root.js";
import api from "./util/api.js";
import 全局配置对象类 from "./util/config.js";
import 基础容器封装 from "./dom/基础组件.js";



/**
 * 路由器类
 * 负责管理路由规则（路径与页面类的映射关系），提供路由注册功能
 */
class 路由器 {
    /**
     * 构造函数：初始化路由规则映射表
     */
    constructor(前缀) {
        this.路由规则 = {}; // 路由路径 → 页面构造函数 的映射（如 '/count' → 计数页面类）

        this.前缀=前缀?前缀:"/"
    }

    /**
     * 注册路由（绑定“路径→页面类”）
     * @param {string} 路由路径 - 要注册的路由路径（如 '/count'）
     * @param {Class} 页面类 - 对应路径的页面构造类
     * @returns {string} 1111-注册成功 | 2222-路由已存在注册失败
     */
    注册路由(路由路径, 页面类) {
        // 检查路由路径是否已存在
        console.log(`注册路由: ${路由路径}, `)
        if (this.路由规则[路由路径]) {
            console.warn(`路由路径 ${路由路径} 已存在，无法重复注册`);
            return "2222";
        }
        this.路由规则[路由路径] = 页面类;
        return "1111";
    }
}

/**
 * 应用核心类
 * 负责页面挂载、路由切换、监听路由变化，管理页面实例的创建与复用
 */
class 应用 {
    /**
     * 构造函数：初始化应用实例
     * @param {Document} html文档 - 页面文档对象（document）
     * @param {路由器} 路由器实例 - 外部传入的路由器实例，用于同步路由规则
     * @param {全局配置对象} 全局配置对象 - 外部传入的全局配置对象，用于存储应用实例和路由器实例
     * @param {object} 额外选项 - 外部传入的额外选项对象，用于自定义配置
     */
    constructor(html文档, 路由器实例, 全局配置对象,额外选项=null) {
        this.全局配置对象=全局配置对象


        this.找不到页面处理=额外选项?额外选项.找不到页面处理?额外选项.找不到页面处理:null:null
        this.根元素 = html文档.getElementById('app'); // 应用挂载的根DOM元素
        this.页面字典 = {}; // 核心：路由路径 → 页面实例 的映射（如 '/count' → 计数页面实例）
        this.当前路由 = ''; // 存储当前激活的路由路径
        this.路由规则 = {}; // 路由路径 → 页面构造函数 的映射（如 '/count' → 计数页面类）

        // 同步外部路由器的路由规则
        if (路由器实例) {
            this.路由规则 = 路由器实例.路由规则;
        }

        // 初始化时监听路由变化
        this.监听路由变化();

    }

    /**
     * 注册路由（绑定“路径→页面类”）
     * @param {string} 路由路径 - 要注册的路由路径（如 '/count'）
     * @param {Class} 页面类 - 对应路径的页面构造类
     * @returns {string} 1111-注册成功 | 2222-路由已存在注册失败
     */
    注册路由(路由路径, 页面类) {
        // 检查路由路径是否已存在
        console.log(`注册路由: ${路由路径},`)
        if (this.路由规则[路由路径]) {
            console.warn(`路由路径 ${路由路径} 已存在，无法重复注册`);
            return {"status":false,"msg":"路由已存在注册失败"}
        }
        this.路由规则[路由路径] = 页面类;
        return {"status":true,"msg":"路由注册成功"}
    }

    /**
     * 切换路由（核心方法）
     * 销毁旧页面DOM，创建/复用目标页面实例并挂载，更新URL hash
     * @param {string} 路由路径 - 要切换到的目标路由路径
     * @returns {string} 404-路由不存在 | 无返回值-切换成功
     */
    切换路由(路由路径) {
        // 1. 清空根元素DOM（移除当前页面）
        this.根元素.innerHTML = '';

        // 路由路径不存在时渲染404页面
        if (!this.路由规则[路由路径]) {
            console.warn(`路由路径 ${路由路径} 不存在，将路由至404页面`);
            let 不存在页面 = null;
            if (this.找不到页面处理) {
                 不存在页面 = this.找不到页面处理(this); // 实例化404页面
                this.根元素.appendChild(不存在页面.容器);
                return {"status":false,"msg":"路由不存在"};
            }else {
                 不存在页面 = new 找不到页面(this); // 实例化404页面
                this.根元素.appendChild(不存在页面.容器);
                return {"status":false,"msg":"路由不存在"};
            }

        }

        // 2. 更新当前激活的路由路径
        this.当前路由 = 路由路径;

        // 3. 创建/复用目标页面实例，挂载到根元素
        if (!this.页面字典[路由路径]) {
            const 页面类 = this.路由规则[路由路径];
            console.log(`切换到路径: ${路由路径}, `)
            this.页面字典[路由路径] = new 页面类(this); // 实例化页面
        }
        this.根元素.appendChild(this.页面字典[路由路径].容器);

        // 4. 更新URL hash（模拟路由跳转，避免页面刷新）
        window.location.hash = 路由路径;
    }

    /**
     * 监听路由变化（hashchange事件）
     * 页面初始化时触发一次路由切换，后续监听hash变化自动切换路由
     */
    监听路由变化() {
        // 监听hash变化事件（如 #/count → #/list）
        window.addEventListener('hashchange', () => {
            // 解析hash路由（如 #/count → /count）
            const 新路由 = window.location.hash.slice(1) || '/';
            this.切换路由(新路由);
        });

        // 页面初始化时，触发一次路由切换（处理初始hash）
        const 初始路由 = window.location.hash.slice(1) || '/';
        this.切换路由(初始路由);
    }
}

/**
 * 404页面类
 * 路由路径不存在时渲染的页面组件
 */
class 找不到页面 {
    /**
     * 构造函数：初始化404页面实例，创建页面容器
     */
     constructor(应用实例) {
        this.应用实例=应用实例
        this.容器 = this.创建容器(); // 页面的根DOM容器
    }

    /**
     * 创建404页面的DOM容器
     * @returns {HTMLElement} 包含404提示的DOM元素
     */
    创建容器() {
        const page = document.createElement('div');
        page.className = 'container';

        const title = document.createElement('h1');
        title.textContent = '404 未找到页面';

        page.appendChild(title);
        return page;
    }
}







/**
 * 页面加载完成后初始化
 * 创建路由器实例、注册路由规则、初始化应用实例
 */

async function 初始化前置() {
    let 全局配置对象;
    /**
     * 全局api实例
     * 用于全局调用api接口
     */
    let api实例;

    全局配置对象 = new 全局配置对象类()
    全局配置对象.api实例 = new api(全局配置对象, true);
    await 全局配置对象.api实例.总初始化()

    /**
     * 容器工具实例
     * 用于创建和管理页面容器
     */
    全局配置对象.容器工具=new 基础容器封装()
    return 全局配置对象

}


function 初始化后置(全局配置对象){
    /**
     * 全局应用实例
     * 供页面内按钮点击等场景调用路由切换方法
     */
    let 应用实例;
    /**
     * 全局路由器实例
     * 用于注册全局路由规则
     */
    let 路由器实例;
    路由器实例 = new 路由器();


    // 注册路由：路径 → 页面类
    // 路由器实例.注册路由('/', 初始页面);

    路由器实例.注册路由('/', 根页面);

    // 初始化应用实例，传入文档对象和路由器实例
    应用实例 = new 应用(document, 路由器实例, 全局配置对象);
    全局配置对象.应用实例=应用实例
    全局配置对象.路由器实例字典={}
    全局配置对象.路由器实例字典[路由器实例.前缀]=路由器实例
    return 全局配置对象




}

//页面开始解析是立即执行初始化前置函数，等待初始化完成后执行初始化后置函数
export async function 全局初始化函数() {
    let 全局配置对象;

    // 等待初始化前置完成，并获取全局配置对象
    全局配置对象 = await 初始化前置();

    // 完成初始化后置操作
    全局配置对象 = 初始化后置(全局配置对象);

    // 返回全局配置对象
    return 全局配置对象;
}


