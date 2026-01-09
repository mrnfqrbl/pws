import datetime
import uuid as _uuid
from typing import Optional, Dict, Any, Union, List, get_args, get_origin, Literal

# 移除重复导入，保留必要的
# from pydantic import BaseModel, validator  # 若未使用可注释/删除
from obj2dict import 可序列化基类 as 可序列化类基础模型
from pydantic import BaseModel


# ------------------- 文档内容模型 -------------------
class 文档内容模型(可序列化类基础模型):
    # 字段注解
    名称: str
    应用: str
    账号: str
    密码: str
    邮箱: str
    邮箱密码: str
    网站: str
    备注: str



    def __init__(self, **kwargs):
        # super().__init__(**kwargs)
        # 按字段注解赋值，使用默认值
        self.名称 = kwargs.get("名称" )
        self.应用 = kwargs.get("应用")
        self.账号 = kwargs.get("账号" )
        self.密码 = kwargs.get("密码")
        self.邮箱 = kwargs.get("邮箱")
        self.邮箱密码 = kwargs.get("邮箱密码")
        self.网站 = kwargs.get("网站")
        self.备注 = kwargs.get("备注")

    @classmethod
    def 字段和类型(cls):
        字段依赖规则 = {
            "名称": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "文档名称，默认空字符串"},
            "应用": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "关联应用名称，默认空字符串"},
            "账号": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "账号信息，默认空字符串"},
            "密码": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "密码信息，默认空字符串"},
            "邮箱": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "邮箱地址，默认空字符串"},
            "邮箱密码": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "邮箱密码，默认空字符串"},
            "网站": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "关联网站地址，默认空字符串"},
            "备注": {"依赖条件": None, "是否必填": False, "默认值": "", "描述": "文档备注信息，默认空字符串"},
        }
        """
        改为结构化返回，与历史记录模型统一风格
        """
        属性字典 = {}
        for 字段, 类型 in cls.__annotations__.items():
            字段元数据 = {
                "类型": None,
                "可选值": None,
                "依赖条件": None,
                "是否必填": None,
                "默认值": None,
                "描述": None,
            }

            # 处理普通类型（str）
            if isinstance(类型, type):
                字段元数据["类型"] = 类型.__name__
            else:
                字段元数据["类型"] = str(类型)

            # 整合依赖规则
            if 字段 in 字段依赖规则:
                规则 = 字段依赖规则[字段]
                字段元数据["依赖条件"] = 规则["依赖条件"]
                字段元数据["是否必填"] = 规则["是否必填"]
                字段元数据["默认值"] = 规则["默认值"]
                字段元数据["描述"] = 规则["描述"]

            属性字典[字段] = 字段元数据
        return 属性字典

# ------------------- 文档模型 -------------------
class 文档模型(可序列化类基础模型):
    # 字段注解
    uuid: str
    序号: int
    文档内容: 文档内容模型

    # 字段依赖规则（结构化元数据）
    字段依赖规则 = {
        "uuid": {
            "依赖条件": None,
            "是否必填": False,
            "默认值": "自动生成8位十六进制UUID",
            "描述": "文档唯一标识，默认自动生成",
        },
        "序号": {
            "依赖条件": None,
            "是否必填": False,
            "默认值": -1,
            "描述": "文档序号，默认值为-1",
        },
        "文档内容": {
            "依赖条件": None,
            "是否必填": True,
            "默认值": None,
            "描述": "文档核心内容，为文档内容模型实例或字典",
        },
    }

    def __init__(self, **kwargs):
        # 修正原有逻辑bug：使用elif避免重复赋值
        self.uuid = kwargs.get("uuid", _uuid.uuid4().hex[:8])
        self.序号 = kwargs.get("序号", -1)

        文档内容 = kwargs.get("文档内容", None)
        if 文档内容 is None:
            # 无传入时创建空实例
            self.文档内容 = 文档内容模型()
        elif isinstance(文档内容, 文档内容模型):
            # 已是模型实例，直接赋值
            self.文档内容 = 文档内容
        else:
            # 字典类型，创建模型实例
            self.文档内容 = 文档内容模型(**文档内容)

    @classmethod
    def 字段和类型(cls):
        """
        改为结构化返回，支持嵌套模型解析，与历史记录模型统一风格
        """
        属性字典 = {}
        for 字段, 类型 in cls.__annotations__.items():
            字段元数据 = {
                "类型": None,
                "可选值": None,
                "依赖条件": None,
                "是否必填": None,
                "默认值": None,
                "描述": None,
            }

            # 1. 处理Literal类型（预留，若后续添加可直接使用）
            泛型源 = get_origin(类型)
            泛型参数 = get_args(类型)
            if 泛型源 is Literal:
                字段元数据["可选值"] = [
                    getattr(cls, p.__name__) if (hasattr(p, "__name__") and hasattr(cls, p.__name__)) else p
                    for p in 泛型参数
                ]
                字段元数据["类型"] = type(字段元数据["可选值"][0]).__name__
            # 2. 处理普通类（如str、int、文档内容模型）
            else:
                if isinstance(类型, type):
                    # 嵌套模型（文档内容模型）递归解析
                    if hasattr(类型, "字段和类型"):
                        字段元数据["类型"] = 类型.字段和类型()
                    else:
                        字段元数据["类型"] = 类型.__name__
                else:
                    # 处理泛型（若有）
                    字段元数据["类型"] = str(类型)

            # 3. 整合依赖规则
            if 字段 in cls.字段依赖规则:
                规则 = cls.字段依赖规则[字段]
                字段元数据["依赖条件"] = 规则["依赖条件"]
                字段元数据["是否必填"] = 规则["是否必填"]
                字段元数据["默认值"] = 规则["默认值"]
                字段元数据["描述"] = 规则["描述"]

            属性字典[字段] = 字段元数据
        return 属性字典

# ------------------- 历史记录模型 -------------------
class 历史记录模型(可序列化类基础模型):
    # 类常量定义
    创建 = "创建"
    修改 = "修改"
    删除 = "删除"
    查询 = "查询"
    成功 = "成功"
    失败 = "失败"

    # 补充：将__init__中的动态属性加入注解，让元数据能解析到
    序号: int
    文档序号: int
    文档uuid: str
    uuid: str
    事件类型: Literal[创建, 修改, 删除, 查询]
    状态: Literal[成功, 失败]
    操作后文档: 文档内容模型 | None
    操作前文档: 文档内容模型 | None
    变化字段: Dict[str, Any] | None
    查询条件: Dict[str, Any] | None
    查询结果: Dict[str, Any] | None

    # 核心：定义字段依赖规则元数据（关键扩展）
    字段依赖规则 = {
        # 基础字段
        "序号": {
            "依赖条件": None,  # 无依赖
            "是否必填": False,
            "默认值": None,
            "描述": "记录的序号，可选",
        },
        "文档序号": {
            "依赖条件": None,
            "是否必填": False,
            "默认值": None,
            "描述": "关联文档的序号，可选",
        },
        "文档uuid": {
            "依赖条件": None,
            "是否必填": False,
            "默认值": None,
            "描述": "关联文档的唯一标识，可选",
        },
        "uuid": {
            "依赖条件": None,
            "是否必填": False,
            "默认值": "自动生成8位十六进制字符串",
            "描述": "历史记录的唯一标识，自动生成",
        },
        # 核心业务字段
        "事件类型": {
            "依赖条件": None,
            "是否必填": True,
            "默认值": None,
            "描述": "操作事件的类型，必须为创建/修改/删除/查询",
        },
        "状态": {
            "依赖条件": None,
            "是否必填": False,
            "默认值": 失败,  # 对应类常量“失败”
            "描述": "操作的结果状态，默认为失败",
        },
        # 动态依赖字段
        "操作后文档": {
            "依赖条件": {"事件类型": [创建, 修改]},  # 依赖事件类型为创建/修改
            "是否必填": True,
            "默认值": None,
            "描述": "创建/修改后的文档内容模型实例",
        },
        "操作前文档": {
            "依赖条件": {"事件类型": [修改, 删除]},  # 依赖事件类型为修改/删除
            "是否必填": True,
            "默认值": None,
            "描述": "修改/删除前的文档内容模型实例",
        },
        "变化字段": {
            "依赖条件": {"事件类型": [修改]},  # 仅依赖事件类型为修改
            "是否必填": True,
            "默认值": None,
            "描述": "修改操作的字段变化，键为字段名，值为新值",
        },
        "查询条件": {
            "依赖条件": {"事件类型": [查询]},  # 仅依赖事件类型为查询
            "是否必填": True,
            "默认值": None,
            "描述": "查询操作的条件，键为字段名，值为查询值",
        },
        "查询结果": {
            "依赖条件": {"事件类型": [查询]},  # 仅依赖事件类型为查询
            "是否必填": True,
            "默认值": None,
            "描述": "查询操作的结果，键为字段名，值为结果值",
        },
    }

    def __init__(self, **kwargs):
        # 基础属性赋值
        self.序号 = kwargs.get("序号")
        self.文档序号 = kwargs.get("文档序号")
        self.文档uuid = kwargs.get("文档uuid")
        self.uuid = kwargs.get("uuid", _uuid.uuid4().hex[:8])

        # 事件类型校验（必填）
        self.事件类型 = kwargs.get("事件类型")
        if self.事件类型 not in (self.创建, self.修改, self.删除, self.查询):
            raise ValueError(f"事件类型必须为：{self.创建},{self.修改},{self.删除},{self.查询}")

        # # 状态赋值与校验（默认失败）
        # self.状态 = kwargs.get("状态", self.失败)
        # if self.状态 not in (self.成功, self.失败):
        #     raise ValueError(f"状态只能是 {self.成功} 或 {self.失败}, 当前值: {self.状态}")
        #
        # # 动态属性赋值（根据事件类型）
        # if self.事件类型 in (self.修改):
        #     操作后文档 = kwargs.get("操作后文档")
        #     if not 操作后文档:
        #         raise ValueError(f"事件类型为{self.事件类型}时，操作后文档不能为空")
        #     self.操作后文档 = 文档内容模型(**操作后文档) if isinstance(操作后文档, dict) else 操作后文档
        # else:
        #     self.操作后文档 = None
        #
        # if self.事件类型 == self.修改:
        #     操作前文档 = kwargs.get("操作前文档")
        #     if not 操作前文档:
        #         raise ValueError("事件类型为修改时，操作前文档不能为空")
        #     self.操作前文档 = 文档内容模型(**操作前文档) if isinstance(操作前文档, dict) else 操作前文档
        #     self.变化字段 = kwargs.get("变化字段")
        #     if not self.变化字段:
        #         raise ValueError("事件类型为修改时，变化字段不能为空")
        # elif self.事件类型 == self.删除:
        #     操作前文档 = kwargs.get("操作前文档")
        #     if not 操作前文档:
        #         raise ValueError("事件类型为删除时，操作前文档不能为空")
        #     self.操作前文档 = 文档内容模型(**操作前文档) if isinstance(操作前文档, dict) else 操作前文档
        # else:
        #     self.操作前文档 = None
        #     self.变化字段 = None
        #
        # if self.事件类型 == self.查询:
        #     self.查询条件 = kwargs.get("查询条件")
        #     if not self.查询条件:
        #         raise ValueError("事件类型为查询时，查询条件不能为空")
        #     self.查询结果 = kwargs.get("查询结果")
        #     if not self.查询结果:
        #         raise ValueError("事件类型为查询时，查询结果不能为空")
        # else:
        #     self.查询条件 = None
        #     self.查询结果 = None

    @classmethod
    def 字段和类型(cls):
        """
        扩展后的方法：返回包含类型、依赖条件、可选值、必填等信息的结构化字典
        """
        属性字典 = {}
        # 遍历类的注解字段
        for 字段, 类型 in cls.__annotations__.items():
            # 初始化字段的元数据
            字段元数据 = {
                "类型": None,
                "可选值": None,
                "依赖条件": None,
                "是否必填": None,
                "默认值": None,
                "描述": None,
            }

            # 1. 处理Literal类型（解析可选值为实际字符串）
            泛型源 = get_origin(类型)
            泛型参数 = get_args(类型)
            if 泛型源 is Literal:
                # 将Literal的参数（类属性，如cls.创建）转为实际字符串值
                字段元数据["可选值"] = [
                    getattr(cls, p.__name__) if (hasattr(p, "__name__") and hasattr(cls, p.__name__)) else p
                    for p in 泛型参数
                ]
                # Literal的基础类型取第一个参数的类型（如str）
                字段元数据["类型"] = type(字段元数据["可选值"][0]).__name__
            # 2. 处理普通类（如文档内容模型、int、str）和泛型（如dict[str, Any]）
            else:
                if isinstance(类型, type):
                    # 自定义类（如文档内容模型）递归解析，普通类型（如str）取类名
                    if hasattr(类型, "字段和类型"):
                        字段元数据["类型"] = 类型.字段和类型()
                    else:
                        字段元数据["类型"] = 类型.__name__
                else:
                    # 处理泛型（如dict[str, Any]），返回字符串描述
                    字段元数据["类型"] = str(类型)

            # 3. 整合预定义的依赖规则
            if 字段 in cls.字段依赖规则:
                规则 = cls.字段依赖规则[字段]
                字段元数据["依赖条件"] = 规则["依赖条件"]
                # 将依赖条件中的类属性转为实际字符串（如创建→"创建"）
                if 字段元数据["依赖条件"]:
                    for 依赖字段, 依赖值列表 in 字段元数据["依赖条件"].items():
                        字段元数据["依赖条件"][依赖字段] = [
                            getattr(cls, v.__name__) if (hasattr(v, "__name__") and hasattr(cls, v.__name__)) else v
                            for v in 依赖值列表
                        ]
                字段元数据["是否必填"] = 规则["是否必填"]
                # 处理默认值（类属性转为实际值）
                默认值 = 规则["默认值"]
                字段元数据["默认值"] = getattr(cls, 默认值.__name__) if (hasattr(默认值, "__name__") and hasattr(cls, 默认值.__name__)) else 默认值
                字段元数据["描述"] = 规则["描述"]

            # 将字段元数据加入属性字典
            属性字典[字段] = 字段元数据

        return 属性字典

# 导出列表
__all__ = ["文档内容模型", "文档模型", "历史记录模型"]

# 测试代码
if __name__ == "__main__":
    # 测试文档模型初始化
    字典 = {
        "序号": 1,
        "文档内容": {
            "名称": "测试文档",
            "密码": "测试密码",
            "邮箱": "测试邮箱",
            "邮箱密码": "测试邮箱密码",
            "网站": "测试网站",
            "备注": "测试备注",
        }
    }
    # 文档 = 文档模型(**字典)
    # print("文档模型转字典：", 文档.转字典())  # 假设可序列化基类有转字典方法

    # 测试字段和类型方法（结构化元数据）
    print("\n文档内容模型字段元数据：")
    import json
    print(json.dumps(文档内容模型.字段和类型(), ensure_ascii=False, indent=4))

    print("\n文档模型字段元数据：")
    print(json.dumps(文档模型.字段和类型(), ensure_ascii=False, indent=4))

    print("\n历史记录模型字段元数据：")
    print(json.dumps(历史记录模型.字段和类型(), ensure_ascii=False, indent=4))