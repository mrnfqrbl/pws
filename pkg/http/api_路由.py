from fastapi import APIRouter, routing, FastAPI


from typing import TYPE_CHECKING

from obj2dict import 可序列化基类

if TYPE_CHECKING:
    from pws.app.core.总线.事件总线 import 事件总线

Route=routing.APIRoute
from pws.app.core.公共类型定义.数据库文档模型 import 文档内容模型,文档模型,历史记录模型

#枚举成功失败
from enum import Enum

class 状态(Enum):
    成功="成功"
    失败="失败"



class 返回模型(可序列化基类):
    成功=状态.成功.value
    失败=状态.失败.value
    def __init__(self,成功:bool=True,数据:dict=None,错误:str=None):
        self.状态=self.成功 if 成功 else self.失败
        self.数据=数据 if 成功 else {}
        self.错误信息=错误 if 错误 else "没有错误"





class http_处理:
    def __init__(self,事件总线实例:"事件总线",app:FastAPI):
        self.总线=事件总线实例
        self.应用=app
        self.应用.get("/get_routes")(self.返回路由表)
        self.蓝图=APIRouter(prefix="/api")
        self.蓝图.get("/get_data_mod")(self.返回数据模型)
        self.蓝图.get("/get_datas")(self.返回数据)
        self.蓝图.get("/get_routes")(self.返回路由表)
        self.蓝图.get("/get_datasets")(self.返回数据集列表)
        self.蓝图.post("/post_create_doc")(self.创建文档)
        self.蓝图.post("/post_update_doc")(self.更新文档)
        self.蓝图.post("/post_create_dataset")(self.创建数据集)





    # get操作

    async def 返回数据模型(self):
        返回={}
        返回["文档内容模型"]=文档内容模型.字段和类型()
        # 返回["文档模型"]=文档模型.字段和类型()
        # 返回["历史记录模型"]=历史记录模型.字段和类型()
        return 返回

    async def 返回数据(self,数据集名称:str="测试数据集bbb"):
        事件=self.总线.发布("数据操作.查询文档",事件数据={"数据集名称":数据集名称})
        数据=事件.事件返回.get("数据操作适配器").数据.get("文档列表")
        返回=数据
        return 返回
    async def 返回路由表(self,前缀:str=""):
        #获取faastapi已注册路径列表
        路由表={}
        for 路由 in self.应用.routes:
            路径=getattr(路由, "path", None)
            方法=getattr(路由, "methods", None)
            名称=getattr(路由, "name", None)
            if 路径 and 方法 and 名称:

                if 路由.path.startswith(前缀):

                        路由表[名称]={
                        "路径":路径,
                        "方法":方法,
                        "名称":名称,
                    }
        return 路由表
    async def 返回数据集列表(self,):
        事件=self.总线.发布("数据操作.获取业务数据集列表",事件数据={})
        返回=事件.事件返回.get("数据操作适配器").数据

        return 返回






    # post操作
    async def 创建数据集(self,请求体:dict=None):
        if not 请求体:
            return {"错误":"请求体不能为空"}
        数据集名称=请求体.get("数据集名称")
        if not 数据集名称:
            return {"错误":"数据集名称不能为空"}
        事件=self.总线.发布("数据操作.创建数据集",事件数据={"数据集名称":数据集名称})
        返回=事件.事件返回.get("数据操作适配器").数据
        print(f"创建数据集:{数据集名称} 返回:{返回}")

        return 返回




    async def 创建文档(self,请求体:dict=None):

        if not 请求体:
            return {"错误":"请求体不能为空"}
        # 校验请求体是否包含数据集名称和文档内容
        if not "数据集名称" in 请求体 or not "文档内容" in 请求体:
            return {"错误":"请求体中必须包含数据集名称和文档内容"}
        数据集名称=请求体.get("数据集名称")
        文档内容=请求体.get("文档内容")

        print(f"创建文档数据集名称:{数据集名称} 文档内容:{文档内容}")
        try:
            #循环取出字典中的每个键值
            # for 键,值 in 文档内容.items():
            #     if not 值 :
            #         #从字典删除这个键值
            #         del 文档内容[键]

            文档内容= 文档内容模型(**文档内容)
        except Exception as e:
            return 返回模型(False,{},f"文档内容结构模型校验失败:{str(e)}").转字典()


        事件=self.总线.发布("数据操作.插入文档",事件数据={"数据集名称":数据集名称,"文档内容":文档内容})
        返回=事件.事件返回.get("数据操作适配器").数据

        if not 返回:
            return 返回模型(False,事件.事件返回.get("数据操作适配器").数据,事件.事件返回.get("数据操作适配器").错误信息).转字典()

        return 返回模型(True,返回,事件.事件返回.get("数据操作适配器").错误信息).转字典()




    async def 更新文档(self,请求体:dict=None):
        数据集名称=请求体.get("数据集名称")
        文档uuid=请求体.get("文档uuid")
        事件=self.总线.发布("数据操作.查询文档",事件数据={"数据集名称":数据集名称,"查询条件":{"uuid":文档uuid}})
        序号=事件.事件返回.get("数据操作适配器").数据.get("文档列表")[0].序号
        文档内容=请求体.get("更新内容")
        文档内容= 文档内容模型(**文档内容)
        文档=文档模型(uuid=文档uuid,序号=序号,文档内容=文档内容)
        事件=self.总线.发布("数据操作.更新文档",事件数据={"数据集名称":数据集名称,"文档uuid":文档uuid,"更新内容":文档})
        返回=事件.事件返回.get("数据操作适配器").数据
        if not 返回:
            return 返回模型(False,事件.事件返回.get("数据操作适配器").数据,事件.事件返回.get("数据操作适配器").错误信息).转字典()
        return 返回模型(True,返回,事件.事件返回.get("数据操作适配器").错误信息).转字典()










