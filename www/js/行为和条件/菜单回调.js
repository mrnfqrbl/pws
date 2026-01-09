

class 菜单回调{
    constructor(全局配置对象,右键菜单实例) {
        this.全局配置对象 = 全局配置对象;
        this.容器工具 = this.全局配置对象.容器工具;
        this.右键菜单实例 = 右键菜单实例;
        this.菜单组 = {
            "键值对菜单": {
                包含类名: ["键值对", "文本"],
                菜单项: {
                    "复制值": (触发元素) => {
                        this.复制值回调(触发元素);
                    },
                    "编辑": (触发元素) => {
                        this.编辑回调(触发元素);
                    },
                    "删除字段(未实现)": (触发元素) => {
                        console
                            .log("删除字段(未实现) 点击事件触发", 触发元素);
                    }
                }
            }
        }
    }


    复制值回调(触发元素) {

        const 键值对容器 = this.右键菜单实例.向上寻找目标类的元素(触发元素, ["键值对"]);
        if (!键值对容器) return;

        const 值 = 键值对容器.querySelector('.值')?.textContent || '';
        if (!值) return;

        // 复制逻辑
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(值)
                .then(() => this.容器工具.显示水印("复制成功", 3, { x: 50, y: 10 }, "15px"));
        } else {
            const 临时输入框 = document.createElement('input');
            临时输入框.value = 值;
            document.body.appendChild(临时输入框);
            临时输入框.select();
            document.execCommand('copy');
            document.body.removeChild(临时输入框);
            this.容器工具.显示水印("降级复制成功", 3, { x: 50, y: 10 }, "15px");
        }
    }




     编辑回调(触发元素) {
        const 键值对容器 = this.右键菜单实例.向上寻找目标类的元素(触发元素, ["键值对"]);
        const 文档容器 = this.右键菜单实例.向上寻找目标类的元素(触发元素, ["文档"]);
        const 文档uuid = 文档容器?.getAttribute('uuid') || '';
        const 键 = 键值对容器.querySelector('.键')?.textContent || '';
        const 值_ = 键值对容器.querySelector('.值') || '';

        const 值 = 值_?.textContent || '';
        //构建所需容器
        const 编辑弹窗容器 = this.容器工具.构建表单容器("","",true,{className:'编辑弹窗'})
        const 标签_键=this.容器工具.构建标签(键)
        this.容器工具.追加元素到容器(编辑弹窗容器,标签_键)
        const 项_修改前 = this.容器工具.创建空容器({classList:['项_修改前','编辑窗口_项_修改前']})
        const 输入框_修改前= this.容器工具.构建输入框("text","输入框_修改前","",{id:'编辑窗口_输入框_修改前',value:值,className:'输入框_修改前',readonly:true})

        const 标签_修改前=this.容器工具.构建标签('修改前','编辑窗口_输入框_修改前',)
        this.容器工具.追加元素到容器(项_修改前,标签_修改前)
        this.容器工具.追加元素到容器(项_修改前,输入框_修改前)

        const 项_修改后 = this.容器工具.创建空容器({classList:['项_修改后','编辑窗口_项_修改后']})
        const 输入框_修改后= this.容器工具.构建输入框("text","输入框_修改后","",{id:'编辑窗口_输入框_修改后',className:'输入框_修改后'})
        const 标签_修改后=this.容器工具.构建标签('修改后','编辑窗口_输入框_修改后',)
        this.容器工具.追加元素到容器(项_修改后,标签_修改后)
        this.容器工具.追加元素到容器(项_修改后,输入框_修改后)
        const 确认按钮 = this.容器工具.构建按钮('确认','',{className:'确认按钮'})
        确认按钮.addEventListener('click',()=>{

            const 新值 = 输入框_修改后.value || ''
            const 键=标签_键.textContent

            if(!新值) return this.容器工具.显示水印("请输入修改后的值", 3, { x: 50, y: 10 }, "15px");
            let 更新文档={
                [键]:新值
            }
            const 当前数据集=全局配置对象.应用实例.页面字典["/"].当前选择数据集
            this.全局配置对象.api实例.发起请求("POST",this.全局配置对象.api实例.api路由表["更新文档"]["路径"],{请求体:{数据集名称:当前数据集,文档uuid:文档uuid,更新内容:更新文档}}).then(
                (响应)=>{
                    if (响应.状态 === "成功")
                    {
                        this.容器工具.显示水印("修改成功", 3, { x: 50, y: 10 }, "15px");
                        console.log("修改成功",响应)
                        //刷新文档
                        值_.textContent = 新值;
                        //关闭弹窗
                        编辑弹窗容器.style.display='none'
                        //删除容器
                        document.body.removeChild(编辑弹窗容器)
                    }else {
                        this.容器工具.显示水印(响应.错误信息, 3, { x: 50, y: 10 }, "15px");
                        console.log("修改失败",响应)
                    }
                }
            ).catch(错误 => {
                this.容器工具.显示水印(错误, 3, { x: 50, y: 10 }, "15px");
                console.log("修改失败",错误)
            })


            console.log("确认按钮点击事件触发");
        })
        const 取消按钮 = this.容器工具.构建按钮('取消','',{className:'取消按钮'})
        取消按钮.addEventListener('click',()=>{
            console.log("取消按钮点击事件触发");
             编辑弹窗容器.style.display='none'
             //删除容器
             document.body.removeChild(编辑弹窗容器)
        })
        this.容器工具.追加元素到容器(编辑弹窗容器,项_修改前)
        this.容器工具.追加元素到容器(编辑弹窗容器,项_修改后)
        this.容器工具.追加元素到容器(编辑弹窗容器,确认按钮)
        this.容器工具.追加元素到容器(编辑弹窗容器,取消按钮)
        编辑弹窗容器.style.cssText=`
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
            z-index: 1000;
        `
         document.body.appendChild(编辑弹窗容器)

        //配置表单的弹出





    }


}



export default 菜单回调;
