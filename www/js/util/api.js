


class api {
    constructor(全局配置对象,debug) {
        this.api路由表=null
        this.异步初始化完成=false

        this.配置=全局配置对象
        this.debug = debug;
        // 1. 先提取公共的 location 源（优先应用.location，兜底window.location，增加可选链容错）
        const locationSource = debug ? null : this.配置?.location ?? window.location;
        // 2. 统一赋值（逻辑清晰，无重复）
        this.主机 = debug ? "192.168.1.104" : locationSource.hostname;
        this.端口 = debug ? 8000 : locationSource.port;
        // 协议修正：保证格式统一为 "http://" 或 "https://"
        this.协议 = debug
            ? "http://"
            : locationSource.protocol.replace(/:$/, "") + "://";

        // （可选）如果需要兼容无 port 的场景（比如默认80/443），可以加兜底：
        // this.端口 = debug
        //     ? 8000
        //     : locationSource.port || (locationSource.protocol === "https:" ? 443 : 80);

        this.默认配置 = {
            超时: 10000,
            凭证: "include",
            请求头: {
                "Content-Type": "application/json",
            },

        };




        //延迟加载路由表


    }
    async 总初始化() {
        await this.初始化路由表()
        // 初始化完成后设置属性
        this.设置属性("异步初始化完成",true)
        return Promise.resolve()
    }
    设置属性(属性名,属性值){
        // console.log("设置属性:",属性名,属性值)
        this[属性名]=属性值
        console.log("属性设置完成:",this[属性名])

    }


    async 获取api路由表() {
        return await this.发起请求("GET", "/get_routes",{"查询参数":{
                "前缀":"/api"
            }})

    }
    async 初始化路由表() {
        this.api路由表 = await this.获取api路由表()


    }

    /**
     * 发起HTTP请求（保持中文命名）
     * @param {string} 方法 - HTTP请求方法（GET/POST/PUT/DELETE等）
     * @param {string} 基础路径 - 基础请求路径（支持路径参数占位符，如 /user/{id}）
     * @param {Object} [配置={}] - 请求配置字典（所有字段均为可选）
     * @param {Object} [配置.请求头] - 请求头（默认取全局配置）
     * @param {number} [配置.超时] - 超时时间（ms，默认取全局配置）
     * @param {RequestCredentials} [配置.凭证] - 凭证策略（默认取全局配置，如 'include'/'same-origin'/'omit'）
     * @param {Object} [配置.路径参数] - 路径参数（替换基础路径中的占位符，如 {id: 123} 替换 /user/{id} 为 /user/123）
     * @param {Object} [配置.查询参数] - URL查询参数（拼接在URL后，与请求方法无关）
     * @param {any} [配置.请求体] - 请求体（仅在支持body的方法中生效：POST/PUT/PATCH/DELETE等）
     */
    async 发起请求(方法, 基础路径, 配置 = {}) {
        // 1. 解构配置参数，设置默认值（优先取配置项，无则取全局配置）
        const {
            请求头 = {},
            超时 = this.默认配置.超时,
            凭证 = this.默认配置.凭证,
            路径参数 = {},
            查询参数 = {},
            请求体 = null // 原"数据"字段，单独抽离为请求体
        } = 配置;

        // 2. 处理路径参数：替换基础路径中的占位符（如 /user/{id} → /user/123）
        let 解析后路径 = 基础路径;
        if (路径参数 && Object.keys(路径参数).length > 0) {
            解析后路径 = 基础路径.replace(/\{(\w+)\}/g, (_, 键) => {
                const 值 = 路径参数[键];
                return 值 !== undefined && 值 !== null ? encodeURIComponent(值) : '';
            });
        }

        // 3. 构建完整URL（协议+主机+端口+解析后的路径）
        // console.debug("完整URL:", `${this.协议}${this.主机}:${this.端口}${解析后路径}`)
        const 完整URL = new URL(`${this.协议}${this.主机}:${this.端口}${解析后路径}`);

        // 4. 处理查询参数：统一拼接至URL（不再依赖请求方法）
        const 无Body方法 = ["GET", "HEAD", "OPTIONS", "TRACE"]; // 不支持请求体的HTTP方法
        if (查询参数 && typeof 查询参数 === "object" && !(查询参数 instanceof FormData)) {
            Object.entries(查询参数).forEach(([键, 值]) => {
                if (值 !== undefined && 值 !== null) {
                    完整URL.searchParams.append(键, 值);
                }
            });
        }

        // 5. 合并全局请求头与当前请求头
        const 最终请求头 = { ...this.默认配置.请求头, ...请求头 };

        // 6. 处理请求体：仅在支持body的方法中生效
        let body = null;
        if (!无Body方法.includes(方法.toUpperCase()) && 请求体 !== undefined && 请求体 !== null) {
            if (请求体 instanceof FormData) {
                // FormData：浏览器自动设置Content-Type为multipart/form-data，无需手动指定
                delete 最终请求头["Content-Type"];
                body = 请求体;
            } else if (请求体 instanceof Blob || 请求体 instanceof URLSearchParams) {
                // Blob/URLSearchParams：直接传递
                body = 请求体;
            } else if (typeof 请求体 === "string") {
                // 字符串：直接传递（需确保符合Content-Type格式）
                body = 请求体;
            } else {
                // 普通对象：转为JSON字符串（默认Content-Type: application/json）
                body = JSON.stringify(请求体);
                // 若全局头未设置，补充JSON类型（防止遗漏）
                if (!最终请求头["Content-Type"]) {
                    最终请求头["Content-Type"] = "application/json";
                }
            }
        }

        // 7. 构建fetch配置项
        const fetch配置 = {
            method: 方法.toUpperCase(), // 统一转为大写
            headers: 最终请求头,
            credentials: 凭证, // 凭证策略（如include：携带跨域Cookie）
            body: body,
        };

        // 8. 超时控制：Promise.race实现超时中断
        const 超时Promise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error(`请求超时（${超时}ms）`)), 超时);
        });

        try {
            // 发起请求（超时竞争）
            const 响应 = await Promise.race([fetch(完整URL, fetch配置), 超时Promise]);

            // 9. 处理HTTP错误（非2xx状态码）
            if (!响应.ok) {
                let 错误信息 = `HTTP错误：${响应.status} ${响应.statusText}`;
                // 尝试解析错误响应体（优先JSON，其次文本）
                try {
                    const 错误数据 = await 响应.json();
                    错误信息 += ` - ${JSON.stringify(错误数据)}`;
                } catch {
                    const 错误文本 = await 响应.text();
                    错误信息 += ` - ${错误文本}`;
                }
                throw new Error(错误信息);
            }

            // 10. 解析响应数据（根据Content-Type自动适配）
            const 响应类型 = 响应.headers.get("Content-Type") || "";
            if (响应类型.includes("application/json")) {
                return await 响应.json();
            } else if (响应类型.includes("text/")) {
                return await 响应.text();
            } else if (响应类型.includes("multipart/form-data") || 响应类型.includes("application/octet-stream")) {
                return await 响应.blob();
            } else {
                // 其他类型返回原始响应（可按需扩展：如arrayBuffer、formData等）
                return 响应;
            }
        } catch (错误) {
            // 统一错误日志，再抛出错误给调用方处理
            console.error(`请求失败 [${方法} ${完整URL}]：`, 错误.message);
            throw 错误;
        }
    }




}

export default api
