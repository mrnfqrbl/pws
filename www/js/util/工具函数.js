

function 判断网络地址是否合法(地址) {
    // 判断是否为空
    if (!地址) return false;

    try {
        // 尝试使用 URL 对象解析地址
        const url = new URL(地址);

        // 如果是合法的完整 URL，则返回 true
        if (url.protocol && url.hostname) {
            return true;
        }
    } catch (e) {
        // 如果是无效的 URL，则继续验证其他形式
    }

    // 使用正则表达式验证纯路径（以 "/" 开头）
    const 路径正则 = /^\/[a-zA-Z0-9-_\/?=&%]*$/;

    // 如果是纯路径形式（如 "/path/to/resource"）
    if (路径正则.test(地址)) {
        return true;
    }

    // 使用正则表达式验证主机名 + 端口 + 路径（例如 "localhost:3000/path/to/resource"）
    const 主机端口路径正则 = /^([a-zA-Z0-9-_]+(\.[a-zA-Z0-9-_]+)*)(:\d+)?(\/[a-zA-Z0-9-_\/?=&%]*)?$/;

    if (主机端口路径正则.test(地址)) {
        return true;
    }

    // 如果没有匹配以上任何情况，则返回 false
    return false;
}


/**
 * 判断键是否存在于对象并返回第一个值
 * @param {Object} 对象 - 要检查的对象
 * @param {string} 键 - 要查找的键名
 * @returns {*} - 如果键存在，则返回第一个匹配的值；否则返回 undefined
 */
function 判断键是否存在于对象并返回第一个值(对象,键){
    // console.log("查询键:",键)
    // 递归函数：检查对象是否包含指定键
    function 递归检查(对象,键){
        let 结果
        // 如果对象是数组或类数组对象，遍历每个元素
        if(Array.isArray(对象) || 对象 instanceof Object){
            for(let 键名 in 对象){
                // 如果当前键名与目标键名匹配，返回 true
                if(键名 === 键){
                    结果 = 对象[键];
                    return 结果;
                }
                // 递归检查当前键名对应的值
                if (Array.isArray(对象[键名]) || 对象[键名] instanceof Object) {
                    结果 = 递归检查(对象[键名],键);
                    if (结果 !== undefined) {
                        return 结果;
                    }else {
                        return undefined
                    }
                }
            }
        }
        // 如果对象不是数组或类数组对象，直接检查键是否存在
        return 对象[键] !== undefined;
    }
        // 调用递归检查函数开始遍历对象
        return 递归检查(对象,键);
    }

// function 对象扁平化(对象){
//     // 递归函数：将对象的所有键值对展开到新对象中
//     function 递归展开(对象,当前路径 = '',结果 = {}){
//         // 遍历对象的每个键
//         for(let 键 in 对象){
//             // 构建新的键路径（当前路径 + 键名）
//             let 新路径 = 当前路径 ? `${当前路径}.${键}` : 键;
//
//             // 如果当前值是数组或类数组对象，递归展开
//             if(Array.isArray(对象[键]) || 对象[键] instanceof Object){
//                 递归展开(对象[键],新路径,结果);
//             } else {
//                 // 否则，将键值对添加到结果对象中
//                 结果[新路径] = 对象[键];
//             }
//         }
//         return 结果;
//     }
//     // 调用递归展开函数开始遍历对象
//     return 递归展开(对象);
// }
//
function 对象扁平化(对象) {
    // 递归展开函数
    function 递归展开(对象, 当前路径 = '', 结果 = {}, 已访问键 = {}) {
        // 遍历对象的每个键
        for (let 键 in 对象) {
            // 构建当前的路径
            let 新路径 = 当前路径 ? `${当前路径}-${键}` : 键;

            // 如果值是对象或数组，进行递归展开
            if (Array.isArray(对象[键]) || 对象[键] instanceof Object) {
                // 如果当前路径未被访问过，则递归展开
                if (!已访问键[新路径]) {
                    已访问键[新路径] = true;  // 标记路径为已访问
                    // 递归展开当前对象的子对象
                    递归展开(对象[键], 新路径, 结果, 已访问键);
                } else {
                    // 如果父级已经存在相同键，直接保存当前键值对
                    结果[键] = 对象[键];
                }
            } else {
                // 判断是否应该直接使用当前键（避免父级拼接）
                if (当前路径 && 已访问键[当前路径]) {
                    // 如果当前路径已经访问过，使用原键
                    结果[键] = 对象[键];
                } else {
                    // 否则，使用拼接路径
                    结果[新路径] = 对象[键];
                }
            }
        }
        return 结果;
    }




    // 调用递归展开函数开始遍历对象
    return 递归展开(对象);
}


const INTERACTION_MODES = {
    TOUCH: '触摸',
    MOUSE: '鼠标'
};

// 判断设备支持的交互方式
function 判断设备交互模式() {
    // 判断是否支持触摸事件
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // 判断是否支持鼠标事件
    const isMouseDevice = !isTouchDevice; // 若非触摸设备，则支持鼠标事件

    // 设备交互模式数组
    let interactionModes = [];

    // 如果设备支持触摸，则加入触摸模式
    if (isTouchDevice) {
        interactionModes.push(INTERACTION_MODES.TOUCH);
    }

    // 如果设备支持鼠标，则加入鼠标模式
    if (isMouseDevice) {
        interactionModes.push(INTERACTION_MODES.MOUSE);
    }

    // 返回设备支持的交互方式数组
    return interactionModes;
}





export { 判断网络地址是否合法,判断键是否存在于对象并返回第一个值,对象扁平化,判断设备交互模式 }
