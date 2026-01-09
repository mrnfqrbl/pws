import aiohttp
from aiohttp import web
import urllib.parse
import asyncio
import socket

# 获取本机内网IP
def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except:
        return "127.0.0.1"

# 代理配置
PROXY_CONFIG = {
    "target_host": "http://127.0.0.1:63342",
    "path_prefix": "/pw_storage/password/pws/www/",
    "proxy_host": "0.0.0.0",
    "proxy_port": 7777,
    "ws_timeout": 300,
    "ws_path_prefixes": ["/jb-server-page"],
    # ========== 关键配置：本机的会话通行证 ==========
    # 1. 从本机浏览器的URL里复制 _ijt 参数（比如你的日志里的 _ijt=5vjhhtdkskvejffoj2ch07ctcg）

    # 2. 从本机浏览器的Cookie里复制（可以在浏览器F12→Application→Cookies里找）
    "session_cookies": {
        # 示例：根据你本机浏览器的实际Cookie填写
        "Idea-6dfc10e7":"ff9dfdf2-5046-4f42-b96f-a02b8dae8704"

    }
}

# 模拟浏览器的请求头
BROWSER_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1"
}

async def proxy_handler(request: web.Request):
    try:
        client_path = request.path
        # 路径映射
        if client_path == "/":
            target_path = PROXY_CONFIG["path_prefix"]
        else:
            target_path = PROXY_CONFIG["path_prefix"].rstrip("/") + client_path

        # ========== 核心修改1：给所有请求添加会话参数 _ijt ==========
        query_string = request.query_string
        # 如果请求里没有_ijt，就加上本机的

        # 拼接最终路径
        if query_string:
            target_path += f"?{query_string}"

        target_url = urllib.parse.urljoin(PROXY_CONFIG["target_host"], target_path)
        print(f"[HTTP转发] 客户端请求：{request.path} → 目标：{target_url}")

        # ========== 核心修改2：给请求头添加本机的Cookie ==========
        headers = dict(request.headers)
        headers.update(BROWSER_HEADERS)
        headers["Host"] = "127.0.0.1:63342"
        # 拼接本机Cookie
        cookie_str = "; ".join([f"{k}={v}" for k, v in PROXY_CONFIG["session_cookies"].items()])
        if cookie_str:
            headers["Cookie"] = cookie_str
        # 移除暴露代理的头
        headers.pop("Proxy-Connection", None)
        headers.pop("X-Forwarded-For", None)

        request_body = await request.read()

        # 转发请求
        async with aiohttp.ClientSession() as session:
            async with session.request(
                    method=request.method,
                    url=target_url,
                    headers=headers,
                    data=request_body,
                    timeout=aiohttp.ClientTimeout(total=10),
                    allow_redirects=False
            ) as target_response:
                print(f"[目标服务响应] 状态码：{target_response.status}")

                response_body = await target_response.read()
                proxy_response = web.Response(
                    body=response_body,
                    status=target_response.status,
                    headers=dict(target_response.headers)
                )

                # 跨域头
                proxy_response.headers.update({
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials": "true",
                    "Access-Control-Allow-Methods": "*",
                    "Access-Control-Allow-Headers": "*"
                })

                return proxy_response

    except Exception as e:
        print(f"[HTTP错误] {str(e)}")
        return web.Response(
            text=f"Proxy Error: {str(e)}",
            status=500,
            headers={"Access-Control-Allow-Origin": "*"}
        )

# WS代理部分保持不变
async def ws_proxy_handler(request: web.Request):
    if not request.headers.get("Upgrade", "").lower() == "websocket":
        return await proxy_handler(request)

    try:
        client_path = request.path
        query_string = request.query_string
        # 给WS请求也加_ijt参数
        if "_ijt" not in query_string:
            if query_string:
                query_string += f"&_ijt={PROXY_CONFIG['session_ijt']}"
            else:
                query_string = f"_ijt={PROXY_CONFIG['session_ijt']}"

        if client_path == "/":
            target_path = PROXY_CONFIG["path_prefix"]
        else:
            target_path = PROXY_CONFIG["path_prefix"].rstrip("/") + client_path

        if query_string:
            target_path += f"?{query_string}"

        target_scheme = "ws" if PROXY_CONFIG["target_host"].startswith("http://") else "wss"
        target_host = PROXY_CONFIG["target_host"].replace("http://", "").replace("https://", "")
        ws_target_url = f"{target_scheme}://{target_host}{target_path}"
        print(f"[WS转发] 客户端请求：{request.path} → 目标：{ws_target_url}")

        # WS请求头加Cookie
        ws_headers = dict(request.headers)
        ws_headers.update(BROWSER_HEADERS)
        ws_headers["Host"] = "127.0.0.1:63342"
        ws_headers["Upgrade"] = "websocket"
        ws_headers["Connection"] = "Upgrade"
        cookie_str = "; ".join([f"{k}={v}" for k, v in PROXY_CONFIG["session_cookies"].items()])
        if cookie_str:
            ws_headers["Cookie"] = cookie_str

        ws_client = web.WebSocketResponse(timeout=PROXY_CONFIG["ws_timeout"])
        await ws_client.prepare(request)

        async with aiohttp.ClientSession() as session:
            async with session.ws_connect(
                    ws_target_url,
                    timeout=PROXY_CONFIG["ws_timeout"],
                    headers=ws_headers
            ) as ws_server:
                async def forward(client, server):
                    async for msg in client:
                        if msg.type == web.WSMsgType.TEXT:
                            await server.send_str(msg.data)
                        elif msg.type == web.WSMsgType.BINARY:
                            await server.send_bytes(msg.data)
                        elif msg.type == web.WSMsgType.CLOSE:
                            await server.close(code=msg.data, message=msg.extra)
                            break

                await asyncio.gather(forward(ws_client, ws_server), forward(ws_server, ws_client))

        return ws_client

    except Exception as e:
        print(f"[WS错误] {str(e)}")
        ws_error = web.WebSocketResponse()
        await ws_error.prepare(request)
        await ws_error.close(code=1011, message=f"WS Proxy Error: {str(e)}")
        return ws_error

async def options_handler(request: web.Request):
    response = web.Response(status=204)
    response.headers.update({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Methods": "*",
        "Access-Control-Allow-Headers": "*"
    })
    return response

def main():
    app = web.Application()
    app.router.add_route("OPTIONS", "/{path:.*}", options_handler)
    for ws_path in PROXY_CONFIG["ws_path_prefixes"]:
        app.router.add_route("GET", f"{ws_path}", ws_proxy_handler)
    app.router.add_route("*", "/{path:.*}", proxy_handler)

    print(f"=== 代理启动完成 ===")
    print(f"客户端访问地址：http://{get_local_ip()}:{PROXY_CONFIG['proxy_port']}")

    web.run_app(app, host=PROXY_CONFIG["proxy_host"], port=PROXY_CONFIG["proxy_port"])

if __name__ == "__main__":
    main()