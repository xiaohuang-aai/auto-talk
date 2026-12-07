# Auto Talk · 特效包装
供口播和知识视频使用的 React / Remotion 包装组件。这里仅有画面层，没有账号、配音、发布或私有生产流程。

## 看一个真实可渲染的例子
需 Node 22+、npm、Chrome/Remotion 支持的 Chromium 浏览器，以及相应系统字体；首次安装或下载浏览器要联网。
```sh
npm ci
npm run studio
# 或直接导出 4 秒无声示例
npm run render
```
结果在 `out/demo.mp4`；已有浏览器可给渲染命令追加 `-- --browser-executable=/path/to/chrome`。

| 文件 | 适合用在 |
|---|---|
| src/AppleMGKit.tsx | 身前／身后分层环绕、侧翼透视玻璃卡、景深标题、进度胶囊、逐条勾选 |
| src/DemoOverlays.tsx | 操作指针、输入框逐字显现、实操窗口 |
| src/components/ | 步骤、关系、趋势、转化与多维比较图形 |
| src/demo.tsx | 开箱示例、每一层进出时机与导出规格 |

环绕请按后轨 → 人物透明前景 → 前轨的顺序合成，普通全屏视频本身不带人物遮罩。重音处出观点，解释用两侧；观点字已表达同一句时，不再叠底部字幕。示例用排版代替人像，不含任何人物、付费模板、字体或第三方视频。使用所依赖的软件时应遵循其许可。
