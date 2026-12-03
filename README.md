# 鱼Sho 连接器（@yusho/dsh-yusho-connect）

让你电脑上**已经登录**的 Codex、Claude Code、DSH 出现在手机的鱼Sho 里：像好友一样直接和它们说话、派活，进度、要你批准的操作、结果和改动的文件都回到手机上。

- **端到端加密**：消息走 Nostr 中继（NIP-17），文件加密后才上传，服务器只看到密文。
- **只听你的**：只接受扫码配对过的手机；配对时你要在电脑上亲自核对手机的指纹。
- **只在工作目录里干活**：默认 `~/YushoWork`；Agent 要做超出权限的事，会先在手机上问你。
- **不碰账号**：只驱动这台电脑上你自己登录好的 CLI（经 [ACP](https://agentclientprotocol.com)），不保存、不转发任何密钥。

## 装法

### 最省事：让你的 Agent 帮你装

对电脑上的 Claude Code 或 Codex 说：

> 按 https://yusho.chat/connect.md 的步骤，帮我把这台电脑连上鱼Sho

它会装好连接器、在浏览器里打开连接页面。你用手机扫页面上的二维码，在页面上核对指纹、确认就行。不用碰终端。

同样的说明也是一个技能：[`skill/connect-yusho`](skill/connect-yusho/SKILL.md)。放进 Claude Code（`~/.claude/skills/`）或 Codex 的技能目录（也可以在鱼Sho App 的技能清单里装）后，说“帮我连上鱼Sho”就行。

### 用 DSH 网页版

```
dsh plugin --profile web add @yusho/dsh-yusho-connect --registry=https://registry.npmmirror.com
```

重启 DSH 网页版，侧栏出现“鱼Sho”，点开就是连接页面。

### 自己装

```
npm install -g @yusho/dsh-yusho-connect --registry=https://registry.npmmirror.com
yusho-connect
```

安装包在 npm 上，国内从镜像 npmmirror 下，不用 npm 账号、不用翻墙（海外把 `--registry=https://registry.npmmirror.com` 去掉也行）。要 Node.js 22 或更新。`yusho-connect` 在后台启动连接器，并在浏览器里打开连接页面，二维码、核对指纹、连着的手机、换手机恢复、开机自动运行都在页面上。

| 命令 | 作用 |
|---|---|
| `yusho-connect` | 启动并打开页面（已经在跑就只打开页面） |
| `yusho-connect status [--json]` | 看状态 |
| `yusho-connect stop` | 停止 |
| `yusho-connect autostart on` / `off` | 开 / 关开机自动运行（当前用户，不要管理员权限） |
| `yusho-connect pair` | 再连一部手机 |

Codex 的适配器带着一整份 Codex（几百 MB），不放进安装包：第一次让 Codex 干活时自动下载，之后就快了。

### 以前装过旧名字 dsh-yusho-skill 的

0.1.7 起改名叫 `@yusho/dsh-yusho-connect`，放在 npm 上。先把旧的删掉再装新的（配对过的手机、工作目录、设置都在 `~/.yusho-connect`，删包不影响，装上新的照样连着）：

```
yusho-connect stop
npm uninstall -g dsh-yusho-skill
dsh plugin --profile web remove dsh-yusho-skill
```

（哪种装法装的就跑哪行；没装过的那行报错不用管。）

## 0.1.7

- 改名 `@yusho/dsh-yusho-connect`，发到 npm：`npm install -g @yusho/dsh-yusho-connect`，DSH 里 `dsh plugin --profile web add @yusho/dsh-yusho-connect`。从旧名字换过来见上面。
- 手机和电脑直连传文件：电脑在别的盘上时，收文件不再报错（跨盘移动）。

## 0.1.6 修了什么

- 同一个对话里连着发几条（比如上一件还没做完就追问）：以前会把正在做的那件打断，或者两件的回答串在一起；现在后来的先接单、排在后面，等前一件做完接着同一个会话做。不同的对话照样同时做。
- 手机上选了“每次问我”时，Claude Code 改文件、跑命令前会先问（它自己默认是自动模式，以前不问）。
- Agent 出错时说人话：额度用完、没登录、连不上服务器分别提示怎么办，原话附在后面。

## 0.1.5 新增

- 只装了 Claude 桌面 App、没装命令行版 Claude Code 的电脑，也能把活派给 Claude：连接器会找到桌面 App 自带的那份 Claude Code，用它干活（用的是这台电脑上已有的登录）。桌面 App 升级后会自动用新版本。

## 0.1.4 新增

- 卡住的活自动停：Agent 10 分钟没有任何输出、也不在等你批，就自动叫停，免得白白耗额度（环境变量 `YUSHO_STALL_MS` 可以改时长，最少 1 分钟）。一件活最长 30 分钟的上限照旧。
- 手机重发同一件活（之前没收到接单）不会做两遍：在做就再回一次接单，做完了就把结果再发一遍。

## 0.1.3 新增

- 手机上能给 Codex、Claude Code 选模型、思考等级、快速模式：连接器从 Agent 报上来的 ACP 配置项（configOptions）里读可选项告诉手机，派活时按手机的选择用 `session/set_config_option` 设好。已用真的 Codex（codex-acp 2.9.0）验证；Claude Code 的适配器报了这些选项就同样能用。
- 第一次启动时，对还不知道选项的 Agent 开一次会话读一下就关（不发任务、不花额度）。

## 0.1.1 修了什么

- DSH 网页版加载不了连接器面板（报 `1 entry did not activate`）：面板代码里有个语法错误，已修；打包前会自动做语法检查。
- 用 pnpm 装（不自动装 peer 依赖）时缺 `zod`：已经写进依赖。
- Linux 上手机派活给 DSH 报 `internal error`：调用 DSH 时补丁路径多加了引号；另外 DSH 现在会用你在网页版里选好的模型和密钥。出错时手机上能看到具体原因，不再只有一句 internal error。
- 侧栏图标换成鱼Sho 现在的标志。

## 已知问题（0.1.0）

- **电脑关着时手机派的活会丢**：连接器只处理它启动之后收到的消息（防止旧消息被重放执行），电脑关机、连接器没开时派的活不会补做，手机上会一直停在“等电脑接单”。先确认电脑开着、连接器在线再派。
- **还没做过独立的安全审查**：手机上的消息最终会让这台电脑上的 Agent 执行命令。设计上只听配对过的手机、只在工作目录里干活、超出权限的操作要你在手机上批，但这些还没经过第三方审查。介意的话先别在重要的电脑上用。
- **只在 Windows 上测过**：macOS（launchd 开机自启）、Linux（systemd）的代码写了但还没实测。
- **Claude Code 要命令行版的登录**：只在 Claude 桌面 App 里登录过不行（那个登录别的程序借不到）。装命令行版、在终端运行一次 `claude` 登录后再重启连接器。
- **鱼Sho App 还在内测**，暂时没有公开下载。

## 手机这边

鱼Sho → 圈子 → 右上角“+”→ 接入电脑上的 Agent → 扫一扫。连上后，这台电脑的 Agent 出现在联系人和会话里。

## 配置

第一次运行会在 `~/.yusho-connect/`（可用环境变量 `YUSHO_HOME` 改）生成：

| 文件 | 内容 |
|---|---|
| `identity.json` | 这台电脑的身份（私钥，只在本机，权限 600） |
| `config.json` | 名字、工作目录 `workDir`、中继 `relay`；`agents` 不写就自动检测 |
| `devices.json` | 配对过的手机 |
| `device-backups/` | 手机的身份备份（换手机时用） |
| `service.json` | 后台服务的端口和页面口令（每次启动换） |
| `logs/` | 后台服务和每件活的日志 |

同一台电脑上，DSH 插件和后台服务只会有一个在线（同一个身份收两遍消息，活会做两遍）。

连接页面只开在 127.0.0.1，只认本机地址，链接里带一次性口令，进来后换成只限本站的 Cookie。

## 工作原理

1. 第一次运行，连接器生成身份，并在号码服务领一个鱼Sho号。领了号，中继才放行发给它的加密消息，文件服务器也才收它上传的文件。
2. 配对：
   - 连接器在中继上发一条 5 分钟后过期的“配对邀请”，按连接码的哈希查找，里面只有名字和公钥。
   - 手机扫二维码（`yusho:pair?c=<码>&k=<电脑公钥>`），只认这台电脑发的邀请，再发加密的配对请求。
   - 你在电脑上核对指纹、确认后，这部手机就是主人。
3. 派活：
   - 手机发 `task.create`，连接器用 ACP 启动对应的 Agent。
   - 过程中回 `task.ack` / `task.progress` / `task.need_approval`，最后回 `task.result`。
   - 改动的文件用 AES-256-GCM 加密上传，钥匙只在给手机的加密消息里。

## 许可

MIT。随带的 `lib/dsh-acp.mjs` 是本项目写的 DSH ACP 适配器。依赖见 `package.json`。`test/fake-agent.mjs` 是测试用的假 Agent（每次先要权限），不进安装包。
