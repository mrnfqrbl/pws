import inspect
import time
import types

#临时重定向object2dict的print
import obj2dict
def 劫持模块print(包):
    def 新print函数(*args,**kwargs):
        for arg in args:
            #如果arg的内容包含self，就不打印
            黑名单=["self 是实例","self 是类"]
            if any(f in arg for f in 黑名单):
                pass


            else:
                __builtins__.print(*args,**kwargs)


    for 模块 in 包.__dict__.values():
        if isinstance(模块,types.ModuleType):
            模块.old_print=模块.__builtins__["print"]
            模块.print=新print函数
            模块.print("self 是实例 如果出现此输出则失败")
            模块.print("劫持模块print成功")

劫持模块print(obj2dict)




import uvicorn

from pws.app import 应用模块
from pws.app.core.公共类型定义.数据库文档模型 import 文档内容模型, 文档模型



def main():
    实例=应用模块(数据库连接字符串="mongodb://localhost:27019/",数据库名称="pws_test")
    实例.http_应用.include_router(实例.http_处理.蓝图)
    #添加跨域
    from fastapi.middleware.cors import CORSMiddleware


    # 2. 注册CORS中间件（优先注册）
    实例.http_应用.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:63342","http://192.168.1.104:8000","http://192.168.1.104:7777"],  # 替换为具体域名，而非*
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],  # 显式声明所有方法
        allow_headers=["Content-Type", "Authorization", "X-Token"],  # 或显式声明常用头：["Content-Type", "Authorization", "X-Token"]
        expose_headers=["Content-Disposition"],  # 可选：暴露自定义响应头
        max_age=3600,  # 可选：预检请求缓存时间（减少OPTIONS请求次数）
    )



    #测试插入文档




    uvicorn.run(实例.http_应用, host="192.168.1.104", port=8000)







if __name__ == "__main__":
    main()




# if __name__ == "__main__":
#
#
#
#     实例=应用模块(数据库连接字符串="mongodb://localhost:27019/",数据库名称="pws_test")
#     测试数据集="测试数据集bbb"
#     实例.事件总线实例.发布("数据操作.创建数据集",事件数据={"数据集名称":测试数据集})
#     内容=文档内容模型(名称="测试文档1",应用="测试应用1",账号="测试账号1",密码="测试密码1",
#                 邮箱="测试邮箱1",邮箱密码="测试邮箱密码1",网站="测试网站1",备注="测试备注1")
#
#
#     #测试插入文档
#
#     实例.事件总线实例.发布("数据操作.插入文档",事件数据={"数据集名称":测试数据集,"文档内容":内容})
#
#     #测试查询文档
#     查询结果=实例.事件总线实例.发布("数据操作.查询文档",事件数据={"数据集名称":测试数据集,"查询条件":{"文档内容.名称": "测试文档1"}})
#
#     print(查询结果.转字典())
#     uuid=查询结果.事件返回.get("数据操作适配器").数据.get("文档列表")[0].uuid
#     print(查询结果.转字典())
#
#
#     #测试更新文档
#     更新内容=文档内容模型(密码="操操操操操操操")
#     更新文档=文档模型(uuid=uuid,文档内容=更新内容)
#     print(更新内容.转字典())
#     实例.事件总线实例.发布("数据操作.更新文档",事件数据={"数据集名称":测试数据集,"文档uuid":uuid,"更新内容":更新文档})
#
#
#     查询结果=实例.事件总线实例.发布("数据操作.查询文档",事件数据={"数据集名称":测试数据集,"查询条件":{"文档内容.名称": "测试文档1"}})
#     print(查询结果.转字典())
#     查询结果=实例.事件总线实例.发布("数据操作.查询文档",事件数据={"数据集名称":测试数据集,"查询条件":{"uuid":uuid}})
#     print(查询结果.转字典())
#
#     实例.事件总线实例.发布("数据操作.删除文档",事件数据={"数据集名称":测试数据集,"文档uuid":uuid})
#
#     查询结果=实例.事件总线实例.发布("数据操作.查询文档",事件数据={"数据集名称":f"{测试数据集}_历史记录","查询条件":{"文档uuid":uuid}})
#     print(查询结果.转字典())
#
#
#
#


