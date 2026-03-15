# Space Runner — 太空无限跑酷

基于 Phaser 3 的像素风格太空跑酷游戏，纯 HTML + JS，无需构建工具。

## 本地运行

直接用任意 HTTP 服务器打开即可（不能直接双击 HTML，浏览器会拦截本地资源）：

```bash
# Python 3
python -m http.server 8080

# Node.js（需要 npx）
npx serve .

# VS Code：安装 Live Server 插件后右键 index.html → Open with Live Server
```

然后打开 http://localhost:8080

## 部署到 Vercel

### 方式一：Vercel CLI

```bash
npm i -g vercel
vercel
```

按提示登录并部署，完成后会给出线上地址。

### 方式二：Vercel 网页拖拽

1. 打开 https://vercel.com/new
2. 将整个项目文件夹拖入页面
3. 点击 Deploy，几秒后即可访问

### 方式三：GitHub 自动部署

1. 把代码推到 GitHub 仓库
2. 在 Vercel 导入该仓库，选择 Framework = Other
3. 后续每次 push 自动部署

## 游戏玩法

| 平台 | 操作 |
|------|------|
| PC   | 空格 / ↑ 键跳跃，支持二段跳 |
| 手机 | 点击屏幕任意位置 / 底部 JUMP 按钮 |

- 躲避三种障碍：**板条箱**（低矮）、**金属柱**（高）、**激光墙**（闪烁蓝光）
- 存活时间越长，分数越高，速度越快
- 最高分自动保存到浏览器本地存储

## 文件说明

```
├── index.html     # 入口页面
├── game.js        # 全部游戏逻辑（Phaser 3 场景）
├── style.css      # 全局样式 + 手机跳跃按钮
├── vercel.json    # Vercel 静态站点配置
└── README.md      # 本文件
```

所有图形均通过 Phaser Graphics API 程序生成，无需任何外部图片资源。
