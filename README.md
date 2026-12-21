# muffin 🐾

一只会翻肚皮的 3D 黑白猫。把鼠标移到 muffin 身上，等它躺好，再轻轻摸摸肚子。它会眯眼、蜷起爪子，冒出小爱心。

[下载 Codex Skill](https://github.com/zhenyu3374909312-crypto/muffin-skill/releases/latest/download/muffin-skill.zip) · [下载离线互动网页](https://github.com/zhenyu3374909312-crypto/muffin-skill/releases/latest/download/muffin.html) · [下载 3D 模型](https://github.com/zhenyu3374909312-crypto/muffin-skill/releases/latest/download/muffin.glb)

![muffin 从坐姿翻身、露出肚皮再坐起来的动画](preview.gif)

## 直接玩

将 [muffin.html](https://github.com/zhenyu3374909312-crypto/muffin-skill/releases/latest/download/muffin.html) 下载到本机，用支持 WebGL 的浏览器打开。模型和渲染库都在这一个文件里，离线也能玩。

| 操作 | muffin 的反应 |
| --- | --- |
| 移入猫身或用手指轻点 | 侧躺，翻出肚皮 |
| 在肚子上来回滑动 | 眯眼、动爪爪、冒爱心 |
| 移开鼠标，等一会儿 | 自己坐起来 |
| 点击「翻个身」 | 保持仰躺，直到点「坐起来」 |
| 点击「转一转」后左右拖动 | 从各个角度观察它 |

## 在 Codex 中使用

1. 下载并解压 [muffin-skill.zip](https://github.com/zhenyu3374909312-crypto/muffin-skill/releases/latest/download/muffin-skill.zip)。
2. 将包含 `SKILL.md` 的整个 `muffin` 文件夹复制到 `~/.codex/skills/`。如果已有同名技能，请先备份。
3. 在 Codex 新对话中输入 `$muffin 叫我的小猫出来`。如果还没有识别到技能，可以重启 Codex。

## 模型与开发

[下载 GLB 模型](https://github.com/zhenyu3374909312-crypto/muffin-skill/releases/latest/download/muffin.glb) 可在支持 glTF 2.0 的三维工具中查看骨骼、贴图和两段动画。**Roll** 是翻身动作，**Pet** 是抚摸循环。网页另行渲染细毛、眼神、呼吸和爱心。

要改页面，可编辑 [界面模板](muffin/scripts/index.txt) 和 [互动代码](muffin/scripts/web.js)，在仓库根目录运行以下命令重新生成离线网页。

```sh
node muffin/scripts/make.cjs
```

发布版保留了根据实拍制作的模型贴图，未包含参考原照或相册。页面在本机运行，无需账户或 API 密钥。渲染使用 [Three.js](https://threejs.org/)，MIT 许可声明随 [渲染库](muffin/scripts/three.cjs) 一同保留。
