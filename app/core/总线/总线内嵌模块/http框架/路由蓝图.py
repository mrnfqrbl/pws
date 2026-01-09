from .url import 格式化路径
from .路由对象 import 路由对象
class 路由蓝图:
    def __init__(self, 路径前缀: str = ""):
        self.路由对象列表=[]
        self.路径前缀 = 路径前缀
        self.路由表 = {}
        self.websocket路由表 = {}
    def 生成路由(self,路径:str,方法:str,处理函数):
        a=路由对象(路径,方法,处理函数)
        self.路由对象列表.append(a)

    def 路由(self, 路径):
        """装饰器：注册HTTP路由"""
        def 装饰器(函数):
            nonlocal 路径
            路径 = 格式化路径(路径)





            print(f"🟠【框架层.路由蓝图】注册路由: 路径 = {self.路径前缀+路径}, 处理函数 = {函数.__name__}")
            self.路由表[self.路径前缀 + 路径] = 函数

            return 函数
        return 装饰器
    def ws_路由(self, 路径):
        """新增：装饰器注册WebSocket路由"""
        def 装饰器(函数):
            print(f"🟠【框架层.路由蓝图】注册WebSocket路由: 路径 = {self.路径前缀+路径}, 处理函数 = {函数.__name__}")
            self.websocket路由表[self.路径前缀 + 路径] = 函数
            return 函数
        return 装饰器
    def get(self,路径:str):
        def 装饰器(函数):
            nonlocal 路径
            路径 = 格式化路径(路径)
            print(f"🟠【框架层.路由蓝图】注册路由: 路径 = {self.路径前缀+路径}, 处理函数 = {函数.__name__}")
            self.生成路由(路径,"GET",函数)
            return 函数
        return 装饰器



if __name__ == "__main__":
   l=路由蓝图("/api")
   @l.get("/a/d/{qq}")
   def a():
       print(123)
       return None
   print(l.__dict__)
