# 国际服 MuMu 回放适配器

本次核对的安装包是 `com.supercell.clashroyale` 17.456.261206（versionCode 172612006），安装后的资源版本为 **17.456.270104**。程序分别校验 21 个 APK、561 个热更新文件和模拟及渲染镜像。只匹配安装包版本无法确认战斗规则。校验清单位于 [release-270104.json](release-270104.json)。

## 在仓库根目录运行

使用 Python 3.11 或更高版本，保留仓库的 `source` 目录结构。以下各项可独立运行。先用浏览器打开自己的 RoyaleAPI 单局回放页，等出牌时间线加载完整，再把页面保存为 `replay.html`。玩家列表、登录页、站方验证页和不完整的时间线无法替代详情页。

```sh
python3 -ISB source/international/replay.py version
python3 -ISB source/international/replay.py inspect --html replay.html
python3 -ISB source/international/replay.py export --html replay.html --output replay.json
python3 -ISB source/international/replay.py check-apks --directory /path/to/apk-input
```

- `inspect` 核对双方各八张卡、卡牌形态、操作数量和页面标记，可加 `--tag` 核对预期对局。新版形态包括进化电磁炮和英雄电击车小队。
- `export` 写出解析后的输入及版本信息，不写入原始 HTML 或玩家资料字段。对局编号等可识别信息仍在文件中，请自行保管。此时 `terminalVerified` 为 `false`。
- `check-apks` 核对包含 `base.apk` 和全部分包的目录。清单仅覆盖本次实际核对过的分包组合。其他语言、密度与架构可能需要另行建档。
- 命令成功时在标准输出写入一行 JSON，失败时以非零状态退出。使用新的输出路径，已有文件和目录不会被覆盖。

## 配有同版运行时的 Apple 芯片 Mac

`ENGINE` 需指向自己已安装且可信的本机运行时根目录，包含已配对的 `build.json`、`render-build.json`、运行模块、私有输入、镜像与图形依赖。仓库只提供适配器、指纹和测试，不分发客户端、运行镜像、游戏素材或账号数据。通用导入和导出功能不依赖该运行时。

```sh
ENGINE=/path/to/your/verified-runtime
python3 -ISB source/international/replay.py check --engine "$ENGINE"
python3 -ISB source/international/replay.py prepare --engine "$ENGINE" --html replay.html --output verified-run
python3 -ISB source/international/replay.py record --engine "$ENGINE" --html replay.html --output recorded-run
```

`prepare` 独立校验操作、模拟往返、可观测终局及输入归属。`record` 从 HTML 开始重新准备并调用本机录制管线，核对终局、帧数、含初态的状态数和视频摘要。两条命令各自占用本机独占槽。录制前至少需要 3 GiB 可用空间，长局应留出更多余量。输出目录含私有诊断数据，请勿提交仓库。

`terminalVerified` 表示与页面可核对的结局一致。网页没有公开的随机种子、隐藏状态和精确历史路径仍无法据此确认，`historicalExact` 保持为 `false`。腾讯安卓与 Windows 的 hotfix77 仍沿用各自的版本和安装说明。

## 离线回归

```sh
python3 -ISB source/international/test_replay.py
python3 -ISB source/android-native/tests/test_replay_locales_270104.py
```

测试使用合成样本，覆盖新形态、残缺页面、输入篡改、录制凭据、排他锁以及英文和西班牙文回放信息。在单独的本机核对中，四份存档详情页共保留 170 条操作，四局均通过该版本的终局和指令往返校验。
