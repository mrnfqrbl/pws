import json
import ast
import inspect
from typing import get_type_hints, Dict, List, Any, Set, Union, Type
from types import FunctionType
from pws.app.core.公共类型定义.数据库文档模型 import 文档内容模型,文档模型,历史记录模型

# -------------------------- 工具函数：解析构造函数参数并生成默认值 --------------------------
def 获取构造函数默认参数(类对象: Type) -> tuple[list, dict]:
    """
    解析类的__init__方法参数，生成默认参数列表和关键字参数字典
    :param 类对象: 要解析的类
    :return: (位置参数列表, 关键字参数字典)
    """
    try:
        # 获取__init__方法的签名
        签名 = inspect.signature(类对象.__init__)
        位置参数 = []
        关键字参数 = {}

        for 参数名, 参数信息 in 签名.parameters.items():
            # 跳过self参数
            if 参数名 == 'self':
                continue
            # 处理有默认值的参数
            if 参数信息.default is not inspect.Parameter.empty:
                关键字参数[参数名] = 参数信息.default
            else:
                # 无默认值的参数，根据类型生成默认值（通用处理）
                参数类型 = 参数信息.annotation
                if 参数类型 is inspect.Parameter.empty:
                    # 无类型注解，按常见类型生成默认值
                    位置参数.append("默认值" if 参数名.startswith(('属性', '名称')) else 0)
                else:
                    # 有类型注解，生成对应类型的默认值
                    if 参数类型 is str:
                        位置参数.append("默认值")
                    elif 参数类型 is int:
                        位置参数.append(0)
                    elif 参数类型 is float:
                        位置参数.append(0.0)
                    elif 参数类型 is bool:
                        位置参数.append(False)
                    else:
                        # 自定义类则递归生成实例（避免循环）
                        位置参数.append(None)
        return 位置参数, 关键字参数
    except Exception as e:
        print(f"解析构造函数参数失败：{e}")
        return [], {}

# -------------------------- 核心：AST解析器 - 提取属性赋值与条件 --------------------------
class 属性条件访问器(ast.NodeVisitor):
    """遍历AST树，收集self.属性赋值及其对应的条件表达式"""
    def __init__(self):
        self.属性赋值字典 = {}  # {属性名: [条件表达式节点列表]}
        self.当前条件列表 = []  # 记录当前层级的条件表达式（处理嵌套if）

    def visit_If(self, node: ast.If):
        """处理if语句：记录条件，递归处理内部节点"""
        # 将当前if的条件加入临时列表
        临时条件 = self.当前条件列表 + [node.test]
        # 处理if体中的节点
        self.当前条件列表 = 临时条件
        for 语句 in node.body:
            self.visit(语句)
        # 处理elif（本质是if的orelse里的if）
        for 语句 in node.orelse:
            self.visit(语句)
        # 恢复当前条件（退出if层级）
        self.当前条件列表 = self.当前条件列表[:-1] if self.当前条件列表 else []

    def visit_Assign(self, node: ast.Assign):
        """处理赋值语句：仅处理self.属性的赋值"""
        for 目标 in node.targets:
            # 匹配self.xxx的赋值（如self.操作后文档 = ...）
            if isinstance(目标, ast.Attribute) and isinstance(目标.value, ast.Name) and 目标.value.id == 'self':
                属性名 = 目标.attr
                # 保存属性名对应的条件表达式节点
                if 属性名 not in self.属性赋值字典:
                    self.属性赋值字典[属性名] = []
                # 复制当前条件列表（避免引用同一列表）
                self.属性赋值字典[属性名].append(self.当前条件列表.copy())

    def visit_AugAssign(self, node: ast.AugAssign):
        """处理增量赋值（如self.xxx += 1，可选支持）"""
        if isinstance(node.target, ast.Attribute) and isinstance(node.target.value, ast.Name) and node.target.value.id == 'self':
            属性名 = node.target.attr
            if 属性名 not in self.属性赋值字典:
                self.属性赋值字典[属性名] = []
            self.属性赋值字典[属性名].append(self.当前条件列表.copy())

# -------------------------- 条件表达式转换：AST节点 → 存在条件结构 --------------------------
def 转换AST条件为存在条件(条件节点: ast.AST) -> List[Dict[str, Any]]:
    """将AST条件节点转换为存在条件描述（支持and/or/==/!=等运算符）"""
    # 处理二元比较表达式（如a == b、x > 10）
    if isinstance(条件节点, ast.Compare):
        左值 = 获取节点字符串(条件节点.left)
        运算符 = 获取比较运算符字符串(条件节点.ops[0])
        右值 = 获取节点字符串(条件节点.comparators[0])
        return [{"类型": "if", "前": 左值, "运算符": 运算符, "后": 右值}]
    elif isinstance(条件节点, ast.BoolOp):
        # 逻辑运算（and/or）
        运算类型 = "and" if isinstance(条件节点.op, ast.And) else "or"
        子条件列表 = []
        for 子值 in 条件节点.values:
            # 递归处理子条件
            子条件列表.extend(转换AST条件为存在条件(子值))
        # 包装逻辑运算（兼容多条件的and/or）
        return [{"类型": 运算类型, "条件列表": 子条件列表}] if len(子条件列表) > 1 else 子条件列表
    elif isinstance(条件节点, ast.Name):
        # 单纯的变量判断（如if 存在标识）
        return [{"类型": "if", "前": 条件节点.id, "运算符": "==", "后": True}]
    elif isinstance(条件节点, ast.Constant):
        # 常量判断（如if True）
        return [{"类型": "yes"}] if 条件节点.value else [{"类型": "no"}]
    else:
        # 未支持的条件类型（返回未知）
        return [{"类型": "未知条件", "原始表达式": 获取节点字符串(条件节点)}]

def 获取节点字符串(节点: ast.AST) -> str:
    """将AST节点转换为字符串（还原表达式）"""
    return ast.unparse(节点).strip()

def 获取比较运算符字符串(运算符节点: ast.AST) -> str:
    """修复：移除不存在的ast.CompareOp，改为ast.AST（运算符节点是ast.Eq/ast.Lt等实例）"""
    运算符映射 = {
        ast.Eq: "==",
        ast.NotEq: "!=",
        ast.Lt: "<",
        ast.LtE: "<=",
        ast.Gt: ">",
        ast.GtE: ">=",
        ast.In: "in",
        ast.NotIn: "not in",
    }
    for 运算符类型, 运算符字符串 in 运算符映射.items():
        if isinstance(运算符节点, 运算符类型):
            return 运算符字符串
    return "未知运算符"

# -------------------------- 新增：获取类/实例的所有属性（含动态属性） --------------------------
def 获取实例所有属性(实例对象: Any) -> Dict[str, Any]:
    """获取实例的所有属性（排除内置属性），返回{属性名: 属性值}"""
    属性字典 = {}
    for 属性名 in dir(实例对象):
        # 排除内置属性（__开头的）
        if not 属性名.startswith('__'):
            try:
                属性值 = getattr(实例对象, 属性名)
                # 排除方法/函数（只保留数据属性）
                if not callable(属性值):
                    属性字典[属性名] = 属性值
            except:
                pass
    return 属性字典

def 获取类的实例属性模板(类对象: Type) -> Dict[str, Any]:
    """
    改进：自动解析构造函数参数并实例化，获取实例的属性模板（解决动态属性问题）
    :param 类对象: 要实例化的类
    :return: 实例属性字典
    """
    try:
        # 解析构造函数参数，生成默认参数
        位置参数, 关键字参数 = 获取构造函数默认参数(类对象)
        # 实例化类（处理自定义类参数为None的情况）
        实例 = 类对象(*位置参数, **关键字参数)
        return 获取实例所有属性(实例)
    except Exception as e:
        # 若仍失败，尝试手动传入测试参数（兜底）
        print(f"自动实例化类{类对象.__name__}失败：{e}，尝试兜底参数实例化")
        try:
            if 类对象.__name__ == "嵌套类":
                实例 = 类对象("嵌套默认值", 0, 0)
            elif 类对象.__name__ == "顶层类":
                实例 = 类对象("顶层默认值", 123)
            else:
                # 其他类尝试无参实例化
                实例 = 类对象()
            return 获取实例所有属性(实例)
        except Exception as e2:
            print(f"兜底参数实例化{类对象.__name__}失败：{e2}")
            return {}

# -------------------------- 核心函数：重构后的转换逻辑 --------------------------
def 转换类为字段描述(类对象: Type, 已处理类集合: Set[int] = None, 实例属性模板: Dict[str, Any] = None) -> List[Dict[str, Any]]:
    """
    重构：支持动态属性、修复条件合并、优化嵌套处理
    :param 类对象: 要转换的类
    :param 已处理类集合: 避免循环引用的已处理类ID集合
    :param 实例属性模板: 类的实例属性模板（解决动态属性问题）
    :return: 字段描述列表
    """
    # 初始化实例属性模板（如果未传入，自动获取）
    if 实例属性模板 is None:
        实例属性模板 = 获取类的实例属性模板(类对象)

    字段描述列表 = []
    # 1. 获取类的类型提示（属性类型）
    try:
        类型提示 = get_type_hints(类对象)
    except (NameError, AttributeError):
        类型提示 = {}  # 无类型提示时为空

    # 2. 解析__init__方法的源代码，提取属性赋值与条件
    属性条件字典 = {}  # {属性名: 条件表达式节点列表}
    if hasattr(类对象, '__init__') and isinstance(类对象.__init__, FunctionType):
        try:
            # 获取__init__方法的源代码（排除装饰器）
            源代码 = inspect.getsource(类对象.__init__)
            # 解析为AST树
            语法树 = ast.parse(源代码)
            # 遍历AST树，收集属性赋值与条件
            访问器实例 = 属性条件访问器()
            访问器实例.visit(语法树)
            属性条件字典 = 访问器实例.属性赋值字典
        except (OSError, SyntaxError):
            # 无法获取源代码（如内置类、动态生成的类），则仅提取类型提示中的属性
            属性条件字典 = {属性名: [] for 属性名 in 类型提示.keys()}

    # 3. 合并所有属性：类型提示 + AST解析的属性 + 实例属性模板（含动态属性）
    所有属性名 = set(类型提示.keys()).union(set(属性条件字典.keys())).union(set(实例属性模板.keys()))
    for 属性名 in 所有属性名:
        # 基础字段信息
        字段信息 = {
            "字段名": 属性名,
            "类型": "未知类型",
            "存在条件": [{"类型": "yes"}]  # 默认存在条件
        }

        # 3.1 处理属性类型（优先类型提示，其次实例属性的实际类型）
        属性类型 = 类型提示.get(属性名, None)
        if 属性类型 is None and 属性名 in 实例属性模板:
            # 从实例属性模板获取实际类型
            属性值 = 实例属性模板[属性名]
            属性类型 = type(属性值)
        字段信息["类型"] = 获取类型字符串(属性类型)

        # 3.2 处理属性的存在条件（修复：重构条件合并逻辑）
        条件节点列表 = 属性条件字典.get(属性名, [])
        if 条件节点列表:
            总条件列表 = []
            for 单个条件节点列表 in 条件节点列表:
                if not 单个条件节点列表:  # 无条件赋值
                    总条件列表 = [{"类型": "yes"}]
                    break
                # 转换每个条件节点为存在条件
                单个条件列表 = []
                for 条件节点 in 单个条件节点列表:
                    单个条件列表.extend(转换AST条件为存在条件(条件节点))
                总条件列表.append(单个条件列表)
            # 修复：正确合并多分支条件为or关系
            if len(总条件列表) > 1 and all(总条件列表):
                字段信息["存在条件"] = [{"类型": "or", "条件列表": [item for sublist in 总条件列表 for item in sublist]}]
            elif len(总条件列表) == 1 and 总条件列表[0]:
                字段信息["存在条件"] = 总条件列表[0]
            else:
                字段信息["存在条件"] = [{"类型": "yes"}]
            # 简化条件列表
            字段信息["存在条件"] = 简化条件列表(字段信息["存在条件"] if isinstance(字段信息["存在条件"], list) else [字段信息["存在条件"]])

        # 3.3 处理嵌套类属性（递归，传入实例属性的实际值作为模板）
        if 属性名 in 实例属性模板:
            属性值 = 实例属性模板[属性名]
            # 判断是否为自定义类实例（排除基础类型和None）
            if isinstance(属性值, object) and not isinstance(属性值, (str, int, float, bool, list, dict, tuple, set, type(None))):
                # 递归处理嵌套类，传入嵌套实例的属性模板
                try:
                    嵌套实例属性模板 = 获取实例所有属性(属性值)
                    字段信息["子属性"] = 转换类为字段描述(type(属性值), 实例属性模板=嵌套实例属性模板)
                except Exception as e:
                    print(f"嵌套类解析失败: {e}")

        字段描述列表.append(字段信息)

    return 字段描述列表
def 获取类型字符串(属性类型: Any) -> str:
    """增强：更好地处理泛型和自定义类"""
    if 属性类型 is None:
        return "未知类型"
    # 处理基础类型
    基础类型映射 = {
        str: "字符串",
        int: "整数",
        float: "浮点数",
        bool: "布尔值",
        list: "列表",
        dict: "字典",
        tuple: "元组",
        set: "集合",
        None: "null",
    }
    if 属性类型 in 基础类型映射:
        return 基础类型映射[属性类型]
    #如果是类返回“类”如果是类实例返回“类实例”
    if isinstance(属性类型, type):
        return "类"
    if isinstance(属性类型, object):
        return "类实例"
    # 处理基础类型的实例（如type("abc")是str）
    if isinstance(属性类型, type) and 属性类型.__name__ in 基础类型映射.values():
        return 属性类型.__name__
    # 处理泛型（如List[str]、Dict[int, str]）
    try:
        类型字符串 = str(属性类型).replace("typing.", "").replace("builtins.", "")
        return 类型字符串
    except:
        # 处理自定义类
        return 属性类型.__name__ if hasattr(属性类型, '__name__') else str(属性类型)

def 简化条件列表(条件列表: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """优化：更鲁棒的条件简化"""
    if not isinstance(条件列表, list):
        return [条件列表] if isinstance(条件列表, dict) else [{"类型": "yes"}]
    # 简单简化：如果存在yes，直接返回[yes]；如果存在no，返回[no]
    包含yes = any(条件.get("类型") == "yes" for 条件 in 条件列表 if isinstance(条件, dict))
    包含no = any(条件.get("类型") == "no" for 条件 in 条件列表 if isinstance(条件, dict))
    if 包含yes:
        return [{"类型": "yes"}]
    if 包含no:
        return [{"类型": "no"}]
    # 去除空条件和重复条件（简单去重）
    简化后的列表 = []
    已见条件集合 = set()
    for 条件 in 条件列表:
        if not isinstance(条件, dict):
            continue
        条件字符串 = json.dumps(条件, sort_keys=True, ensure_ascii=False)
        if 条件字符串 not in 已见条件集合 and 条件:
            已见条件集合.add(条件字符串)
            简化后的列表.append(条件)
    return 简化后的列表 if 简化后的列表 else [{"类型": "yes"}]

# -------------------------- 测试：处理动态属性和嵌套类 --------------------------
if __name__ == "__main__":
    class 嵌套类:
        def __init__(self, 嵌套属性1: str, 嵌套属性2: Any, 层: int = 0):
            # 动态设置属性
            setattr(self, f"嵌套_{层}_属性1", 嵌套属性1)
            setattr(self, f"嵌套_{层}_属性2", 嵌套属性2)

    class 顶层类:
        def __init__(self, 属性1: str, 属性2: int):
            self.顶层属性1 = 属性1  # 显式属性（无类型提示）
            self.顶层属性2 = 属性2  # 显式属性（无类型提示）
            # 嵌套类（含动态属性）
            self.嵌套_属性1 = 嵌套类(嵌套属性1="嵌套值1", 嵌套属性2=嵌套类(嵌套属性1="嵌套值2", 嵌套属性2=123, 层=2), 层=1)

    # 1. 转换类为字段描述（自动处理动态属性和嵌套）
    # 字段描述 = 转换类为字段描述(顶层类)
    # # 2. 格式化输出（方便查看）
    # print(json.dumps(字段描述, ensure_ascii=False, indent=2))
    文档内容模型=转换类为字段描述(文档内容模型)
    print(f"文档内容模型字段描述：{json.dumps(文档内容模型, ensure_ascii=False, indent=2)}")

