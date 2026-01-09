
import root组件 from "../dom/root_组件.js";
import 右键菜单 from "../util/右键菜单.js";
import 移动端交互处理 from "../util/移动端事件.js";
import { 判断设备交互模式 } from "../util/工具函数.js";
import 菜单回调 from "../行为和条件/菜单回调.js";

/**
 * 根页面类，负责初始化页面、绑定事件、处理业务逻辑
 */

class 根页面 {
    constructor(应用实例) {
        this.页面初始化完成=false
        this.应用实例 = 应用实例
        this.全局配置对象 = this.应用实例.全局配置对象
        this.root组件实例 = new root组件()
        this.容器工具 = this.全局配置对象.容器工具
        this.api = this.应用实例.全局配置对象.api实例
        this.右键菜单实例 = new 右键菜单(this.全局配置对象);
        this.移动端交互实例 = new 移动端交互处理(this.全局配置对象);
        this.交互模式 = 判断设备交互模式();
        this.菜单回调实例 = new 菜单回调(this.全局配置对象,this.右键菜单实例);
        this.容器=null



        // 初始化业务配置 + 页面
        this.初始化业务配置();
        this.初始化();
        // 初始化交互事件

        this.初始化交互事件();
    }

        /**
     * 初始化业务配置（右键菜单 + 移动端交互）
     * @returns     无
     */
    初始化业务配置() {

        this.右键菜单实例.设置菜单组(this.菜单回调实例.菜单组);


        // 2. 移动端交互业务配置
        const 交互项 = {
            包含类名: ["键值对"],
            处理回调: (触发元素) => {
                this.复制值回调(触发元素);
            }
        };
        this.移动端交互实例.设置交互项(交互项);
    }

        /**
     * 通用复制值回调（右键 + 移动端共用）
     * @param 触发元素  触发复制操作的元素
     * @returns     无
     */


        /**
     * 初始化交互事件（根据设备模式绑定）
     * @returns     无
     */
    初始化交互事件() {
        const html = document.documentElement;
        this.容器工具.设置元素属性(html, { 模式: this.交互模式 });

        if (this.交互模式.includes('触摸') && this.交互模式.includes('鼠标')) {
            this.右键菜单实例.绑定全局事件();
        } else if (this.交互模式.includes('鼠标')) {
            this.右键菜单实例.绑定全局事件();
        } else if (this.交互模式.includes('触摸')) {
            // 移动端交互事件已在类内部绑定
        }
    }

        /**
     * 渲染页面
     * @returns     无
     */
    async 渲染总数据容器(总数据,当前选择数据集,标题字段名称){
        console.log("开始渲染总数据容器")
        const 总容器= this.root组件实例.构建总文档容器(总数据, 标题字段名称,当前选择数据集)
        //如果this容器存在总容器也就是class为总文档的元素时替换否则新增
        if(this.总容器){
            this.容器.replaceChild(总容器,this.总容器)
        }else{
            this.容器.appendChild(总容器)
        }
        this.总容器 = 总容器
        this.当前挂载的渲染数据容器 = 总容器


    }

    /**
     * 初始化页面
     * @returns     无
     */
    async 初始化() {
        //先清空容器
        this.标题字段="名称"
        this.容器 = this.容器工具.创建空容器({className:"根元素"})

        //获取数据集列表
        const 数据集列表路径 = this.api.api路由表.返回数据集列表.路径
        const 数据集列表 = await this.api.发起请求("GET", 数据集列表路径, {})
        this.当前选择数据集 = 数据集列表[0]


        //
        const 创建数据集按钮= this.容器工具.构建按钮("创建数据集","button",{id:"创建数据集按钮"})
        创建数据集按钮.onclick = () => {
            this.创建数据集()
        }
        this.容器工具.追加元素到容器(this.容器,创建数据集按钮)

        this.数据集选择器= this.容器工具.构建下拉选项框("选择数据集",数据集列表,"数据集列表选择")
        this.数据集选择器.onchange = () => {
            this.切换数据集()
        }



        this.容器工具.追加元素到容器(this.容器,this.数据集选择器)


        this.获取数据路径 = this.api.api路由表.返回数据.路径

        const 数据 = await this.api.发起请求("GET", this.获取数据路径, {查询参数:{数据集名称:this.当前选择数据集}})
        this.数据 = 数据
        this.总容器 = null
        console.log(数据)
        // const 总容器 = this.root组件实例.构建总文档容器(数据, this.标题字段,this.当前选择数据集)
        // this.容器.appendChild(总容器)
        // this.总容器 = 总容器
        // this.当前挂载的渲染数据容器 = 总容器
        this.渲染总数据容器(数据,this.当前选择数据集,this.标题字段)



        const 搜索框 = this.构建搜索框()
        this.容器.prepend(搜索框)
        this.监听搜索框失去焦点()
        this.页面初始化完成=true

    }



    async 切换数据集(){
        this.当前选择数据集 = this.数据集选择器.value

        const 最新数据= await this.api.发起请求("GET", this.获取数据路径, {查询参数:{数据集名称:this.当前选择数据集}})
        this.渲染总数据容器(最新数据,this.当前选择数据集,this.标题字段)
    }


        /**
     * 构建搜索框
     * @returns     搜索框容器元素
     */
    构建搜索框() {
        const 搜索框 = this.容器工具.创建空容器({ id: "主搜索框", className: "搜索框" })
        const 搜索框按钮 = this.容器工具.构建按钮("搜索", "button", { id: "搜索框按钮" })
        const 输入框 = this.容器工具.构建输入框("搜索关键词", "搜索框输入框", "输入关键词搜索")
        搜索框.appendChild(搜索框按钮)
        搜索框.appendChild(输入框)

        搜索框按钮.onclick = () => {
            this.执行搜索(输入框.value)
        }
        return 搜索框
    }


    /**
     * 执行搜索
     * @param 关键词
     * @returns     无
     */
    执行搜索(关键词) {
        if (关键词 === '') {
            const 水印 = this.容器工具.构建水印容器(
                "请输入搜索关键词", 5, { x: 50, y: 15 }, "25px"
            )
            document.getElementById("水印").appendChild(水印)
            return
        }

        function 文档是否命中(obj, 关键词) {
            for (const 键 in obj) {
                const 值 = obj[键]
                if (typeof 值 === 'string') {
                    if (值.includes(关键词)) return true
                } else if (typeof 值 === 'object' && 值 !== null) {
                    if (文档是否命中(值, 关键词)) return true
                }
            }
            return false
        }

        const 匹配项 = []
        for (const 文档 of this.数据) {
            if (文档是否命中(文档, 关键词)) {
                匹配项.push(文档)
            }
        }

        const 搜索结果 = this.root组件实例.构建总文档容器(匹配项, '名称')

        if (this.当前挂载的渲染数据容器) {
            this.容器.replaceChild(
                搜索结果,
                this.当前挂载的渲染数据容器
            )
            this.当前挂载的渲染数据容器 = 搜索结果
        } else {
            this.容器工具.构建页面严重错误容器(
                "页面渲染出现严重错误：当前挂载的渲染数据容器不存在"
            )
        }
    }

    async 获取数据(){
        const 数据 = await this.api.发起请求("GET", this.获取数据路径, {查询参数:{数据集名称:this.当前选择数据集}})
        return 数据
    }



    // 菜单按钮回调(触发元素){
    //
    //
    // }
    // 移动端附加元素() {
    //     const 附加元素= this.容器工具.创建空容器({classList:["附加元素"]})
    //     const 附加按钮 = this.容器工具.构建按钮("选项", "button", )
    //     附加按钮.onclick = () => {
    //
    //     }
    //
    //
    // }

    /**
     *
     * 创建数据集
     */
    async 创建数据集(){
        const 数据集名称 = prompt("请输入数据集名称")
        if (!数据集名称) this.容器工具.显示水印("数据集名称不可为空")

        let 路径=this.api.api路由表["创建数据集"]["路径"]
        let 返回= await this.api.发起请求("POST",路径, {请求体:{
            数据集名称:数据集名称
        }})
        const 数据集列表 = await this.api.发起请求("GET", this.api.api路由表.返回数据集列表.路径)
        this.数据集选择器.添加选项(数据集列表)
        console.log(返回)



    }



    /**
     * 监听搜索框失去焦点事件
     * 当搜索框失去焦点且输入框内容为空时，恢复显示总容器
     * 并在300毫秒后检查输入框是否为空
     */
    监听搜索框失去焦点() {
        const 搜索框 = document.getElementById("主搜索框")
        const 输入框 = 搜索框.querySelector("input")

        let 定时器ID = null

        输入框.addEventListener("blur", () => {
            定时器ID = setTimeout(() => {
                if (输入框.value === '') {
                    console.log("输入框失去焦点且已被清空")
                    this.容器.replaceChild(
                        this.总容器,
                        this.当前挂载的渲染数据容器
                    )
                    this.当前挂载的渲染数据容器 = this.总容器
                    console.log("this.当前挂载的渲染数据容器已被替换为this.总容器")
                }
            }, 300)
        })
    }
}

export default 根页面;