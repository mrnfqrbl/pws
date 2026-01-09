import 基础容器封装 from "./基础组件.js";
import {判断键是否存在于对象并返回第一个值,对象扁平化} from "../util/工具函数.js";
class root组件 extends 基础容器封装{
    constructor(){
        super();
    }

    构建键值对容器(键,值,扩展属性={}) {
        const 键值对容器 = this.创建空容器({className:'键值对'})
        const 键容器 = this.构建文本容器(键,{className:'键'})
        const 键值对分隔符 = this.构建文本容器(":",{className:'分隔符'})
        const 值容器 = this.构建文本容器(值,{className:'值'})
        键值对容器.appendChild(键容器)
        键值对容器.appendChild(键值对分隔符)
        键值对容器.appendChild(值容器)

        //添加简易样式
        键值对容器.style.display = 'flex'
        键值对容器.style.alignItems = 'center'
        //边框和边距
        键值对容器.style.border = '1px solid #ccc'
        键值对容器.style.marginBottom = '5px'
        return 键值对容器
    }
    构建单个文档容器(文档={},标题字段名称=''){
        const 文档容器 = this.创建空容器({classList:['文档',"支持右键"]})
        //如果标题字段名称不为空且历遍文档存在对应的键无论层级都将值作为标题内容
        let 标题内容 = ''
        if(标题字段名称 && (标题内容 = 判断键是否存在于对象并返回第一个值(文档,标题字段名称))){


        }
        else{
            //如果标题字段名称为空或历遍文档不存在对应的键无论层级都将第一个值不是非可序列化值的键作为标题内容
             let i = 0
             let 临时对象= Object.keys(文档)
             标题内容 = 文档[临时对象[i]]
             while(!标题内容 || 标题内容.trim() === ''){
                 i++
                 if (i >= 临时对象.length) break; // 防止超出键数组长度
                 标题内容 = 文档[临时对象[i]]
             }
        }
        const 预览区域容器 = this.创建空容器({className:'预览区域'})
        const 文档标题 = this.构建文本容器(标题内容,"p",{className:'标题'})
        预览区域容器.appendChild(文档标题)
        const 文档内容 = this.创建空容器({className:'文档内容'})
        const 扁平化文档 = 对象扁平化(文档)
        for (const key in 扁平化文档) {
            const 值 = 扁平化文档[key]

            if (key === "uuid"){
                this.设置元素属性(文档容器,{uuid:值})
                this.设置元素属性(文档内容,{uuid:值})
            }else{
                文档内容.appendChild(
                    this.构建键值对容器(key, 值)
                )
            }


        }
        //添加简易样式
        文档容器.style.padding = '10px'
        文档容器.style.border = '1px solid #ccc'
        文档容器.style.marginBottom = '10px'
        文档容器.appendChild(预览区域容器)
        文档容器.appendChild(文档内容)

        return 文档容器
    }

    构建总文档容器(文档数组=[],标题字段名称='',数据集名称='测试'){
        const 总文档容器 = this.创建空容器({className:'总文档',数据集名称:数据集名称})
        for (const 文档 of 文档数组) {
            总文档容器.appendChild(
                this.构建单个文档容器(文档,标题字段名称,标题字段名称)
            )
        }

        //添加简易样式
        总文档容器.style.padding = '10px'
        return 总文档容器
    }
}


export default root组件
