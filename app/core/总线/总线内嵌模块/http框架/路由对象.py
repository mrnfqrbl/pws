


class 路由对象:
    def __init__(self,路径,方法,处理函数):
        self.路径=路径
        self.方法=方法
        self.处理函数=处理函数


    def __repr__(self) -> str:
        类名称 = self.__class__.__name__
        方法 = sorted(self.方法 or [])
        路径,处理函数名称 = self.路径, self.处理函数.__name__
        return f"{类名称}(路径={路径!r}, 处理函数名称={处理函数名称!r}, 方法={方法!r})"
