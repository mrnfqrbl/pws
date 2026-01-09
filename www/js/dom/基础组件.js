import {判断网络地址是否合法} from "../util/工具函数.js";




class 基础容器封装 {


    // 构造函数：可初始化根容器，方便统一管理
    constructor() {



        // 定义默认样式类名映射（统一管理，方便维护）

        Object.defineProperty(this, '默认样式类', {
            value: {

                输入框: '输入框',
                按钮: '按钮',
                文本容器: '文本',
                表单容器: '表单',
                下拉选项框: '下拉选项框',
                单选框组: '单选框组',
                复选框组: '复选框组',
                文本域: '文本域',
                标签: '标签'
            },
            writable: false,
            enumerable: true,
            configurable: false
        });
        Object.defineProperty(this,'默认属性',{
            value: {

                输入框: {classList: [this.默认样式类.输入框],type: 'text',value:"",placeholder: '默认提示信息:请输入内容',},
                按钮: {type: 'button',classList: [this.默认样式类.按钮]},
                文本容器: {classList: [this.默认样式类.文本容器],tagName:'p'},
                表单容器: {classList: [this.默认样式类.表单容器],method:"POST"},
                下拉选项框: {classList: [this.默认样式类.下拉选项框],type: 'select',value:"",placeholder: '默认提示信息:请选择',},
                单选框组: {classList: [this.默认样式类.单选框组],type: 'radio',value:"",placeholder: '默认提示信息:请选择',},
                复选框组: {classList: [this.默认样式类.复选框组],type: 'checkbox',value:"",placeholder: '默认提示信息:请选择',},
                文本域: {classList: [this.默认样式类.文本域],type: 'textarea',value:"",placeholder: '默认提示信息:请输入内容',},
                标签: {classList: [this.默认样式类.标签]}
            },
            writable: false,
            enumerable: true,
            configurable: false
        })

        Object.defineProperty(this,"元素追加位置组",{
            value: {
                "头":["start","起始","开头","前"],
                "中":["middle","中间","中间位置","中"],
                "尾":["end","末尾","结尾","后"],
            },
            writable: false,
            enumerable: true,
            configurable: false
        })

    }

    /**
     * 【优化现有】创建空容器
     * @param {Object} 扩展属性 - 可选，如{id: 'container1', className: 'form-container'}
     * @returns {HTMLDivElement} 空容器元素
     */
    创建空容器(扩展属性={}) {
        const 空容器 = document.createElement('div');
        // 合并扩展属性，规范化属性设置
        this.设置元素属性(空容器, 扩展属性);
        return 空容器;
    }

    /**
     * 构建输入框（暂停修改）
     * @param {string} 输入框类型 - text/number/password等
     * @param {string} 输入框名称 - name属性
     * @param {string} 提示内容 - placeholder
     * @param {Object} 扩展属性 - 可选，如{id: 'input1', className: 'form-input'}
     * @returns {HTMLInputElement} 输入框元素
     */
    构建输入框(输入框类型='', 输入框名称, 提示内容='', 扩展属性 = {}) {
        const 输入框 = document.createElement('input');
        //附加默认属性

        this.设置元素属性(输入框, this.默认属性.输入框)
        // 确保传递输入框类型合法且与默认不同
        const 合法类型 = ['text', 'password', 'email', 'number', 'tel', 'url', 'search', 'date', 'time','file','checkbox','radio','submit','reset'];
        // 检查输入框类型是否有效
        if (输入框类型 && 合法类型.includes(输入框类型) && 输入框类型 !== this.默认属性.输入框.type) {
            输入框.type = 输入框类型;
        }
        else {
            输入框.type = this.默认属性.输入框.type
        }
        输入框.name = 输入框名称;
        if (提示内容) {
            输入框.placeholder = 提示内容;
        }
        else {
            输入框.placeholder =this.默认属性.输入框.placeholder
        }

        if (输入框.type === "submit" || 输入框.type === "reset") {
            输入框.value = 输入框名称;
        }



        //如果扩展属性不等于对象，就合并默认属性
        if (typeof 扩展属性 !== 'object' || 扩展属性 === null) {
            //报错
            throw new Error('扩展属性必须是一个对象')
        }
        // 合并扩展属性，规范化属性设置
        this.设置元素属性(输入框, 扩展属性);

        return 输入框;
    }

    /**
     * 构建按钮（暂停修改）
     * @param {string} 按钮文字 - 按钮显示文本
     * @param {string} 按钮类型 - button/submit/reset，默认button
     * @param {Object} 扩展属性 - 可选，样式/事件等
     * @returns {HTMLButtonElement} 按钮元素
     */
    构建按钮(按钮文字, 按钮类型 = '', 扩展属性 = {}) {
        const 按钮 = document.createElement('button');
        //附加默认属性
        this.设置元素属性(按钮, this.默认属性.按钮)
        按钮.textContent = 按钮文字;
        const 合法类型 = ['button', 'submit', 'reset']
        // 检查按钮类型是否有效
        if (按钮类型 && 合法类型.includes(按钮类型) && 按钮类型 !== this.默认属性.按钮.type) {
            按钮.type = 按钮类型;
        }
        else {
            按钮.type = this.默认属性.按钮.type
        }

        this.设置元素属性(按钮, 扩展属性);
        return 按钮;
    }

    /**
     * 构建文本容器(改不了一点)
     * @param {string} 文本内容 - 显示的文本内容
     * @param {string} 标签类型 - p/span/div等，默认p
     * @param {Object} 扩展属性 - 可选
     * @returns {HTMLElement} 文本容器元素
     */
    构建文本容器(文本内容,扩展属性 = {},标签类型 = 'p') {
        const 合法标签类型=['p','span','div']
        // 检查标签类型是否有效
        if (!标签类型 || !合法标签类型.includes(标签类型) || 标签类型 === this.默认属性.文本容器.tagName) {
            标签类型 = this.默认属性.文本容器.tagName
        }

        const 文本容器 = document.createElement(标签类型);
        this.设置元素属性(文本容器, this.默认属性.文本容器)
        文本容器.textContent = 文本内容;
        this.设置元素属性(文本容器, 扩展属性);
        return 文本容器;
    }


    /**
     * 构建表单容器(未完成)
     * @param {boolean} 是否为自定义行为表单 - 是否为自定义行为表单，默认false
     * @param {string} 提交地址 - action属性
     * @param {string} 提交方法 - method，默认post
     * @param {Object} 扩展属性 - 可选
     * @returns {HTMLFormElement} 表单元素
     */
    构建表单容器(提交地址 = '', 提交方法 = '',是否为自定义行为表单=false,扩展属性 = {}) {
        const 表单容器 = document.createElement('form');
        const 合法方法 = ['POST', 'GET','post','get']
        //如果提交地址提交方法合法且不为空
        if (!是否为自定义行为表单) {
            if (判断网络地址是否合法(提交地址)) {
                表单容器.action = 提交地址;

                if (合法方法.includes(提交方法)) {

                    表单容器.method = 提交方法;
                } else {
                    表单容器.method = this.默认属性.表单容器.method
                }
            } else {
                this.构建页面严重错误容器('提交地址格式错误 请检查提交地址是否合法并确认提交方法合法')
            }


        }
        // console.log(表单容器)
        this.设置元素属性(表单容器, 扩展属性);
        // 保存根容器为表单，方便后续操作

        return 表单容器;
    }

    /**
     * 【优化现有】构建下拉选项框（支持value和文本不同）
     * @param {string} 下拉选项名称 - name属性
     * @param {Array} 下拉选项数组 - 格式：['选项1'] 或 [{value: 'v1', text: '文本1'}]
     * @param {Object} 扩展属性 - 可选
     * @returns {HTMLSelectElement} 下拉框元素
     */
    构建下拉选项框 = (下拉选项名称, 下拉选项数组, 扩展属性 = {}) => {
        const 下拉选项框 = document.createElement('select');
        下拉选项框.name = 下拉选项名称;

        // 合并默认类名和用户自定义类名
        下拉选项框.classList.add(this.默认样式类.下拉选项框);
        if (扩展属性.className) {
            下拉选项框.classList.add(扩展属性.className);
        }
        this.设置元素属性(下拉选项框, 扩展属性);

        // 内部函数：负责将选项数组添加到下拉框，自动去重
        下拉选项框.添加选项 = (选项数组) => {
            // 先获取当前已有的 value 集合
            const 已有值集合 = new Set(Array.from(下拉选项框.options).map(opt => opt.value));

            选项数组.forEach(选项 => {
                const value = typeof 选项 === 'object' ? 选项.value ?? 选项 : 选项;

                // 如果已有则跳过
                if (已有值集合.has(value)) return;

                const 选项元素 = document.createElement('option');
                if (typeof 选项 === 'object' && 选项.value === undefined && 选项.text === undefined) throw '下拉选项数组格式错误：对象必须包含value或text属性';

                if (typeof 选项 === 'object') {
                    选项元素.value = 选项.value;
                    选项元素.textContent = 选项.text;
                } else {
                    选项元素.value = 选项;
                    选项元素.textContent = 选项;
                }

                下拉选项框.appendChild(选项元素);
                已有值集合.add(value); // 更新集合
            });
        };

        // 初始化调用一次，添加所有选项
        下拉选项框.添加选项(下拉选项数组);

        return 下拉选项框;
    };

    /**
     * 【修复核心问题】构建单选框组（原问题：radio无textContent，需配合label）
     * @param {string} 单选框名称 - name属性（保证同一组）
     * @param {Array} 单选框数组 - ['选项1'] 或 [{value: 'v1', text: '文本1'}]
     * @param {Object} 扩展属性 - 可选
     * @returns {HTMLDivElement} 包含所有单选框+标签的容器
     */
    构建单选框组(单选框名称, 单选框数组, 扩展属性 = {}) {
        const 单选框组 = document.createElement('div');

        // 合并默认类名和用户自定义类名
        单选框组.classList.add(this.默认样式类.单选框组)
        if (扩展属性.className) {
            单选框组.classList.add(扩展属性.className)
        }
        this.设置元素属性(单选框组, { name: 单选框名称, ...扩展属性 });

        单选框数组.forEach((选项, 索引) => {
            // 1. 创建单选框
            const 单选框 = document.createElement('input');
            单选框.type = 'radio';
            单选框.name = 单选框名称;
            单选框.value = typeof 选项 === 'object' ? 选项.value : 选项;

            // 2. 设置选中状态（支持对象格式）
            const 是否选中 = typeof 选项 === 'object' && 选项.checked !== undefined
                ? 选项.checked
                : (索引 === 0); // 索引0默认选中
            单选框.checked = 是否选中;

            // 3. 创建标签（解决文字显示问题）
            const 标签 = document.createElement('label');
            // 给单选框标签添加默认类名
            标签.classList.add(this.默认样式类.标签)
            if (扩展属性.className) {
                标签.classList.add(扩展属性.className)
            }
            标签.textContent = typeof 选项 === 'object' ? 选项.text : 选项;
            标签.prepend(单选框); // 单选框嵌入标签，点击文字也能选中

            // 4. 追加到组容器
            单选框组.appendChild(标签);
            // 添加分隔符，优化布局
            单选框组.appendChild(document.createTextNode(' '));
        });

        return 单选框组;
    }

    /**
     * 构建复选框组
     * @param {string} 复选框名称 - 组内所有复选框的name属性（统一）
     * @param {Array} 复选框数组 - ['选项1'] 或 [{value: 'v1', text: '文本1', checked: true}]
     * @param {Object} 扩展属性 - 可选，给容器div的额外属性
     * @returns {HTMLDivElement} 复选框组容器
     */
    构建复选框组(复选框名称, 复选框数组, 扩展属性 = {}) {
        const 复选框组 = document.createElement('div');

        // 合并默认类名和用户自定义类名
        复选框组.classList.add(this.默认样式类.复选框组)
        if (扩展属性.className) {
            复选框组.classList.add(扩展属性.className)
        }
        // 给容器设置属性（组名称 + 扩展属性）
        this.设置元素属性(复选框组, { name: 复选框名称, ...扩展属性 });

        for (const 选项 of 复选框数组) {
            // 1. 创建复选框
            const 复选框 = document.createElement('input');
            复选框.type = 'checkbox';
            // 核心：组内所有复选框name统一，保证FormData按组收集
            复选框.name = 复选框名称;
            // 2. 设置value（强制转字符串，避免布尔值/数字问题）
            const 原始值 = typeof 选项 === 'object' ? 选项.value : 选项;
            复选框.value = String(原始值);
            // 3. 设置选中状态
            复选框.checked = typeof 选项 === 'object' ? (选项.checked || false) : false;

            // 4. 创建标签（点击文字选中）
            const 标签 = document.createElement('label');
            // 给复选框标签添加默认类名
            标签.classList.add(this.默认样式类.标签)
            if (扩展属性.className) {
                标签.classList.add(扩展属性.className)
            }
            标签.textContent = typeof 选项 === 'object' ? 选项.text : 选项;
            标签.prepend(复选框);

            // 5. 追加到组容器（空格分隔符）
            复选框组.appendChild(标签);
            复选框组.appendChild(document.createTextNode(' '));
        }
        return 复选框组;
    }

    /**
     * 构建文本域（多行输入框）
     * @param {string} 文本域名称 - name属性
     * @param {string} 提示内容 - placeholder
     * @param {number} 行数 - rows属性，默认5
     * @param {Object} 扩展属性 - 可选
     * @returns {HTMLTextAreaElement} 文本域元素
     */
    构建文本域(文本域名称, 提示内容, 行数 = 5, 扩展属性 = {}) {
        const 文本域 = document.createElement('textarea');
        文本域.name = 文本域名称;
        文本域.placeholder = 提示内容;
        文本域.rows = 行数;

        // 合并默认类名和用户自定义类名
        文本域.classList.add(this.默认样式类.文本域)
        if (扩展属性.className) {
            文本域.classList.add(扩展属性.className)
        }
        this.设置元素属性(文本域, 扩展属性);
        return 文本域;
    }

    /**
     * 构建标签（label）
     * @param {string} 标签文字 - 显示文本
     * @param {string} 关联ID - for属性，关联输入框ID
     * @param {Object} 扩展属性 - 可选
     * @returns {HTMLLabelElement} 标签元素
     */
    构建标签(标签文字, 关联ID = '', 扩展属性 = {}) {
        const 标签 = document.createElement('label');
        标签.textContent = 标签文字;
        if (关联ID) 标签.htmlFor = 关联ID;

        // 合并默认类名和用户自定义类名
        标签.classList.add(this.默认样式类.标签)
        if (扩展属性.className) {
            标签.classList.add(扩展属性.className)
        }
        this.设置元素属性(标签, 扩展属性);
        return 标签;
    }

    // /**
    //  * 构建下拉选择框（select）
    //  * @param {string} 下拉名称 - name属性
    //  * @param {Array} 选项数组 - ['选项1'] 或 [{value: 'v1', text: '文本1'}]
    //  * @param {Object} 扩展属性 - 可选
    //  * @returns {HTMLSelectElement} 下拉选择框元素
    //  */
    // 构建下拉选择框(下拉名称, 选项数组, 扩展属性 = {}) {
    //     return this.构建下拉选项框(下拉名称, 选项数组, 扩展属性)
    // }

    // -------------------------- 通用工具方法 --------------------------
    /**
     * 合并类名（处理默认类名和自定义类名，支持多个class）
     * @param {string} 默认类名 - 组件的默认样式类
     * @param {string} 自定义类名 - 用户传入的类名（可选）
     * @returns {string} 合并后的类名字符串
     */
    合并类名(默认类名, 自定义类名) {
        if (!自定义类名) return 默认类名;
        // 去重并合并（避免重复类名）
        const 类名集合 = new Set([...默认类名.split(' '), ...自定义类名.split(' ')]);
        return Array.from(类名集合).join(' ');
    }

    /**
     * 查找子元素
     * @param {HTMLElement} 容器 - 父容器元素
     * @param {Array|string} 选择器 - 数组或字符串 且单个选择器不限制格式 类型
     * @param {boolean|number} 是否多结果 - 是否返回多个元素，默认false，true为所有结果，数字为具体数量
     * @param {Object} 扩展选项 - 可选参数，如{数量: 1, 筛选函数: null, 排序: false}
     *
     * @returns {Node|Array} 默认返回单个元素，或返回多个元素的数组
     */
    查找子元素(容器, 选择器, 是否多结果 = false, 扩展选项 = {}) {
        let 数量= 是否多结果? 是否多结果 !== true? 是否多结果:0:1;
        throw new Error('查找子元素方法未实现')







    }

    /**
     * 通用属性设置（批量设置元素属性，避免重复代码）
     * @param {HTMLElement} 元素 - 目标DOM元素
     * @param {Object} 属性对象 - 如{id: 'xxx', className: 'yyy', style: {color: 'red'}}
     */
    设置元素属性(元素, 属性对象) {
        // 验证属性对象是否合法

        if (!属性对象 || typeof 属性对象 !== 'object') return;

        try{
            // 遍历属性对象中的每一项
            for (const [键, 值] of Object.entries(属性对象)) {
                // 处理样式属性
                if (键 === 'style' && typeof 值 === 'object') {
                    Object.assign(元素.style, 值);
                }
                // 处理className，添加新的class
                else if (键 === 'className') {
                    if (typeof 值 === 'string'){
                        元素.classList.add(值);
                    }else if (Array.isArray(值)){
                        元素.classList.add(...值);
                    }


                }
                else if (键 === 'classList') {
                    if (typeof 值 === 'string') {
                        元素.classList.add(...值.split(' '));
                    }
                    //如果为列表
                    else if (Array.isArray(值)) {
                        元素.classList.add(...值);
                    }
                    else new Error('classList属性必须是字符串或数组')
                }
                // 处理普通属性
                //如果值为数组则模拟classList的添加方法
                else {
                    if (Array.isArray(值)) {
                        多值属性.添加值(元素,键,值);
                    }
                    else {
                        元素.setAttribute(键, 值);
                    }
                }

            }
        }
        catch (错误) {
            //如果报错是因为属性无法被修改因为只读则
            if (错误.message.includes('which has only a getter')) {


            } else {
                throw 错误; // 其他错误触发异常
            }


        }
    }

    /**
     * 追加子元素到容器（支持单个/多个元素）
     * @param {HTMLElement} 父容器 - 父元素
     * @param {HTMLElement|Array} 子元素 - 单个元素或元素数组
     * @param {string} 位置 - 插入位置，默认末尾，可选开头，中间
     */
    追加元素到容器(父容器, 子元素, 位置 = '末尾') {
        if (!父容器 || !子元素) return;

        const 子元素列表 = Array.isArray(子元素) ? 子元素 : [子元素];

        子元素列表.forEach(elem => {
            if (elem instanceof HTMLElement) {
                // 处理开头和末尾的插入
                if (this.元素追加位置组.头.includes(位置)) {
                    父容器.insertAdjacentElement('afterbegin', elem); // 插入到开头
                } else if (this.元素追加位置组.尾.includes(位置)) {
                    父容器.insertAdjacentElement('beforeend', elem); // 插入到末尾
                } else if (this.元素追加位置组.中.includes(位置)) {
                    // 插入到中间位置：找到父容器的中间元素并插入
                    const 子元素数量 = 父容器.children.length;
                    if (子元素数量 > 0) {
                        // 计算中间位置的索引
                        const 中间位置索引 = Math.floor(子元素数量 / 2);
                        const 中间元素 = 父容器.children[中间位置索引];
                        父容器.insertBefore(elem, 中间元素); // 插入到中间
                    } else {
                        // 如果父容器为空，直接添加到末尾
                        父容器.appendChild(elem);
                    }
                }
            }
        });
    }
    /**
     * 绑定事件（通用事件绑定，支持批量）
     * @param {HTMLElement} 元素 - 目标元素
     * @param {string|Object} 事件类型 - 'click' 或 {click: 回调, change: 回调}
     * @param {Function} 回调函数 - 事件触发的回调（单事件时生效）
     */
    绑定事件(元素, 事件类型, 回调函数) {
        if (!元素) return;
        // 批量绑定
        if (typeof 事件类型 === 'object') {
            for (const [类型, 回调] of Object.entries(事件类型)) {
                元素.addEventListener(类型, 回调);
            }
        } else {
            // 单个绑定
            元素.addEventListener(事件类型, 回调函数);
        }
    }

    /**
     * 清空容器内容
     * @param {HTMLElement} 容器 - 目标容器，默认清空根容器
     */
    清空容器(容器 = null) {
        //优雅的清空容器而不是直接吧html清空
        if (容器) {
            while (容器.firstChild) {
                容器.removeChild(容器.firstChild);
            }
        }
    }

    /**
     * 收集表单数据
     * @param {HTMLFormElement} 表单 - 表单DOM元素
     * @returns {Object} 格式化的表单数据
     */
    收集表单数据(表单) {
        const 表单数据 = new FormData(表单);
        const 数据对象 = {};

        // 1. 先获取所有唯一的表单字段名
        const 所有字段名 = new Set(表单数据.keys());

        // 2. 遍历每个字段名，用getAll获取所有值（强制转数组）
        所有字段名.forEach(键 => {
            const 所有值 = 表单数据.getAll(键);
            // 对复选框组：强制转数组；对其他元素（输入框、单选框）：取第一个值
            // 判断是否为复选框组：表单中存在多个同名的checkbox
            const 是复选框组 = 表单.querySelectorAll(`input[type="checkbox"][name="${键}"]`).length > 1;

            if (是复选框组) {
                数据对象[键] = 所有值; // 复选框组始终返回数组（空数组/单元素/多元素）
            } else {
                数据对象[键] = 所有值[0]; // 普通元素返回单个值
            }
        });

        return 数据对象;
    }

    /**
     * 构建水印容器(完活)
     * @param {string} 水印文本
     * @param {number} 显示时长 秒，0 表示不自动销毁
     * @param {{x:number,y:number}} 显示位置 百分比坐标，例如 {x:50, y:15}
     * @param {string} 字体大小 CSS 字体大小，如 '14px'
     * @returns {HTMLElement}
     */
    构建水印容器(
        水印文本,
        显示时长 = 3,
        显示位置 = { x: 50, y: 15 },
        字体大小 = '14px'
    ) {
        const 水印标签 = this.创建空容器('水印标签')

        水印标签.textContent = 水印文本

        /* ===== 位置：视口固定定位 ===== */
        水印标签.style.position = 'fixed'
        水印标签.style.left = `${显示位置.x}%`
        水印标签.style.top  = `${显示位置.y}%`
        水印标签.style.transform = 'translate(-50%, -50%)'

        /* ===== 尺寸与排版（略大于文字，固定） ===== */
        水印标签.style.padding = '12px 24px'
        水印标签.style.borderRadius = '10px'
        水印标签.style.whiteSpace = 'nowrap'
        水印标签.style.display = 'inline-flex'
        水印标签.style.alignItems = 'center'
        水印标签.style.justifyContent = 'center'
        水印标签.style.boxSizing = 'border-box'

        /* ===== 外观：深灰背景 + 反色文字 ===== */
        水印标签.style.backgroundColor = 'rgba(55, 55, 55, 0.85)'
        水印标签.style.color = '#ffffff'
        水印标签.style.fontSize = 字体大小
        水印标签.style.fontWeight = '500'
        水印标签.style.letterSpacing = '1px'

        /* ===== 行为约束 ===== */
        水印标签.style.userSelect = 'none'
        水印标签.style.pointerEvents = 'none'
        水印标签.style.zIndex = '9999'

        /* ===== 显隐动画 ===== */
        水印标签.style.opacity = '0'
        水印标签.style.transition = 'opacity 0.25s ease'

        requestAnimationFrame(() => {
            水印标签.style.opacity = '1'
        })

        /* ===== 自动销毁逻辑 ===== */
        if (显示时长 > 0) {
            setTimeout(() => {
                水印标签.style.opacity = '0'
                setTimeout(() => {
                    水印标签.remove()
                }, 250)
            }, 显示时长 * 1000)
        }

        return 水印标签
    }



    /**
     * 显示水印(完活)
     * @param {string} 水印文本
     * @param {number} 显示时长 秒，0 表示不自动销毁
     * @param {{x:number,y:number}} 显示位置 百分比坐标，例如 {x:50, y:15}
     * @param {string} 字体大小 CSS 字体大小，如 '14px'
     * @returns undefined
     */
     显示水印(
        水印文本,
        显示时长 = 3,
        显示位置 = { x: 50, y: 15 },
        字体大小 = '14px'
    ) {
        const 水印容器 = this.构建水印容器(水印文本, 显示时长, 显示位置, 字体大小)
        this.追加元素到容器(document.body,水印容器,'末尾')
        return undefined

    }



    构建页面严重错误容器(错误信息) {
        // ===== 1. 控制台输出（给开发者）=====
        console.error('[严重错误]', 错误信息)

        // ===== 2. 清空整个页面（防止残留状态）=====
        document.body.replaceChildren()

        // ===== 3. 全屏遮罩容器 =====
        const 覆盖层 = document.createElement('div')
        覆盖层.style.position = 'fixed'
        覆盖层.style.top = '0'
        覆盖层.style.left = '0'
        覆盖层.style.width = '100vw'
        覆盖层.style.height = '100vh'
        覆盖层.style.display = 'flex'
        覆盖层.style.alignItems = 'center'
        覆盖层.style.justifyContent = 'center'
        覆盖层.style.backgroundColor = '#0f172a' // 深蓝灰
        覆盖层.style.zIndex = '2147483647'       // 最高层级
        覆盖层.style.fontFamily =
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial'

        // ===== 4. 错误卡片 =====
        const 错误卡片 = document.createElement('div')
        错误卡片.style.maxWidth = '520px'
        错误卡片.style.padding = '28px 32px'
        错误卡片.style.borderRadius = '12px'
        错误卡片.style.backgroundColor = '#020617'
        错误卡片.style.boxShadow =
            '0 20px 40px rgba(0,0,0,0.6)'
        错误卡片.style.textAlign = 'center'

        // ===== 5. 标题 =====
        const 标题 = document.createElement('div')
        标题.textContent = '发生严重错误'
        标题.style.fontSize = '20px'
        标题.style.fontWeight = '700'
        标题.style.color = '#f87171'
        标题.style.marginBottom = '12px'

        // ===== 6. 错误信息 =====
        const 内容 = document.createElement('div')
        内容.textContent = 错误信息
        内容.style.fontSize = '14px'
        内容.style.lineHeight = '1.6'
        内容.style.color = '#e5e7eb'
        内容.style.wordBreak = 'break-word'

        // ===== 7. 组合 =====
        错误卡片.appendChild(标题)
        错误卡片.appendChild(内容)
        覆盖层.appendChild(错误卡片)
        document.body.appendChild(覆盖层)

        return 覆盖层
    }

    /**
     * 收集表单数据（兼容复选框组：强制保留键，未勾选则为空数组）
     * @param {HTMLFormElement} 表单 - 表单DOM元素
     * @returns {Object} 格式化的表单数据（复选框组始终为数组，无缺失键）
     */
    收集表单数据_a(表单) {
        const 表单数据 = new FormData(表单);
        const 数据对象 = {};

        // 步骤1：获取表单中所有复选框组的唯一name（去重）
        const 所有复选框 = 表单.querySelectorAll('input[type="checkbox"]');
        const 复选框组名称列表 = [...new Set(Array.from(所有复选框).map(cb => cb.name))];

        // 步骤2：获取表单中所有普通字段名（输入框、单选框、下拉框等）
        const 普通字段名列表 = [...new Set(Array.from(表单数据.keys()))];

        // 步骤3：先处理所有普通字段（输入框、单选框等），复选框组暂不处理
        普通字段名列表.forEach(键 => {
            // 排除复选框组（后续单独处理）
            if (!复选框组名称列表.includes(键)) {
                数据对象[键] = 表单数据.get(键); // 普通字段取单个值
            }
        });

        // 步骤4：单独处理复选框组（核心：强制保留键，未勾选则为空数组）
        复选框组名称列表.forEach(组名称 => {
            // 获取该组所有勾选值（数组）
            const 勾选值列表 = 表单数据.getAll(组名称);
            // 无论是否勾选，都给数据对象赋值：勾选值数组（空数组/多元素数组）
            数据对象[组名称] = 勾选值列表;
        });

        return 数据对象;
    }
}

class 多值属性 {
    // 静态方法：添加值
    static 添加值(元素, 属性名, 属性值) {
        // 确保元素存在
        if (!元素) {
            console.error("元素不存在");
            return;
        }

        // 如果属性值是数组，模拟 classList 添加多个类名
        if (Array.isArray(属性值)) {
            属性值.forEach(值 => {
                多值属性.添加单一值(元素, 属性名, 值);
            });
        } else {
            // 如果属性值是单一值，直接添加
            多值属性.添加单一值(元素, 属性名, 属性值);
        }
    }

    // 静态方法：处理单一属性值的添加
    static 添加单一值(元素, 属性名, 属性值) {

        // 获取当前值
        const 当前值 = 元素.getAttribute(属性名);
        if (当前值) {
            // 如果当前值已存在，追加新值（空格分隔）
            元素.setAttribute(属性名, 当前值 + ' ' + 属性值);
        } else {
            // 如果当前值不存在，直接设置新值
            元素.setAttribute(属性名, 属性值);
        }
    }
}

export default 基础容器封装



