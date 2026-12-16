# MacauEdge 安卓 APK 云端自动打包与自动更新指南

本目录已完整配置好 **Capacitor 6 安卓原生工程 + GitHub Actions 云端自动编译流水线**。  
你本机不需要安装 Android Studio、Java 或任何安卓 SDK，只要把本目录推送到 GitHub，云端会自动完成两件事：
1. 自动把最新网页发布到 **GitHub Pages**（在线自动更新源）；
2. 自动云端编译出 **两个可直接安装的 `.apk` 安装包**，直接挂到仓库的 **Releases** 页面供手机下载安装。

---

## 一、两个 APK 安装包该装哪一个？

| 安装包 | 推荐度 | 特点与适用场景 | 以后怎么更新 |
| :--- | :---: | :--- | :--- |
| **`MacauEdge-AutoUpdate.apk`** | **强烈推荐** | 真正的安卓桌面 App（带独立黑桃图标、深色全屏无地址栏），壳内加载在线最新网页 + Service Worker 离线缓存。 | **永久自动热更新**：以后你在电脑上改完代码/新增牌面并 `git push`，手机打开 App 自动同步最新版，**不用重装 APK**。 |
| **`MacauEdge-Offline.apk`** | 备用 | 100% 纯离线独立包，所有 24 天牌面、120 道考题与实时 DCFR 引擎全打进安装包内，首次断网也能秒开。 | 打开 App 时顶部会自动提示「发现新版本」，点一下即可下载最新 APK 安装。 |

> **国内直连提示**：如果你在内地无梯子环境下访问 `github.io` 偶尔较慢，可以把 `www/` 静态文件放到国内可直连的静态托管（如阿里云 OSS / 腾讯云 EdgeOne / 自有域名），然后在 GitHub 仓库的 `Settings → Secrets and variables → Actions → Variables` 里新建变量 `LIVE_APP_URL` 填上你的网址，再重新跑一次构建，生成的 `MacauEdge-AutoUpdate.apk` 就会走你的国内极速地址。

---

## 二、第一次上手：只需 3 步拿到你的 APK（约 5 分钟）

### 第 1 步：在 GitHub 建一个仓库
1. 打开 GitHub，点右上角 `+` → `New repository`。
2. 仓库名例如填 `macauedge-poker`，建议选 **Public**（免费开启 GitHub Pages 与无限额度 Actions）。
3. 点 `Create repository`。

### 第 2 步：把 `poker-trainer` 目录推送上去
在终端进入 `poker-trainer` 目录执行（把 `<你的用户名>` 换成你的 GitHub 用户名）：

```bash
cd /home/t3svc/play/w6/poker-trainer
git init
git branch -M main
git add .
git commit -m "初始化 MacauEdge 50/100 安卓 APK 自动构建工程"
git remote add origin https://github.com/<你的用户名>/macauedge-poker.git
git push -u origin main
```

### 第 3 步：打开 GitHub Pages 并下载 APK
1. 进到你刚建的 GitHub 仓库页面，点上方 **`Settings`** → 左侧 **`Pages`**。
2. 在 **Build and deployment → Source** 下拉框选 **`GitHub Actions`**（这一步只需做一次）。
3. 切回仓库上方 **`Actions`** 标签，等约 3–5 分钟，看到 **`Build Android APK & Deploy Web`** 变成绿色对勾 ✅。
   - 如果第 1 次推上去时还没开启 Pages，点进该 workflow 右上角 **`Re-run all jobs`** 即可让 Pages 同步上线。
4. 回到仓库主页右侧 **`Releases`**，直接点下载 **`MacauEdge-AutoUpdate.apk`**（或 **`MacauEdge-Offline.apk`**），传到安卓手机（或手机浏览器直接打开该 Release 页面下载），点安装即可！

---

## 三、以后日常更新怎么操作？

1. 你让我（或你自己）在 `poker-trainer` 里新增牌面、修改考题、升级沙盒算法。
2. 改完后顺手推一次代码：
   ```bash
   git add .
   git commit -m "新增牌面与算法优化"
   git push
   ```
3. **如果你手机装的是 `MacauEdge-AutoUpdate.apk`**：
   - 等 GitHub Actions 跑完（约 1 分钟更新完 Pages），你下次在手机上打开 MacauEdge App，**内容自动就是最新的**，也可以点右上角 `🔄` 按钮立刻强制同步。
4. **如果你手机装的是 `MacauEdge-Offline.apk`**：
   - 等 Actions 跑完自动发布新 Release 后，打开 App 顶部会自动弹出绿色「发现新版本」横幅，点一下下载覆盖安装即可。

---

## 四、进阶可选：配置固定正式签名（用于离线版无痛覆盖安装）

默认情况下，云端会用安卓 Debug 密钥签名，**装 `AutoUpdate` 版完全够用**（因为装一次后就走热更新，不用反复覆盖装 APK）。

如果你打算长期使用 `MacauEdge-Offline.apk`，希望每次新版本 APK 都能**直接覆盖安装且不丢失本机学习进度**，可以一次性配置固定 Release 签名密钥：

1. 在有 Java 的机器上生成一次 keystore（妥善保存在本地，**千万不要上传到 Git 仓库**）：
   ```bash
   keytool -genkey -v -keystore macauedge-release.keystore \
     -alias macauedge -keyalg RSA -keysize 2048 -validity 10000
   ```
2. 把 keystore 转成单行 base64：
   ```bash
   base64 -w 0 macauedge-release.keystore
   ```
3. 在 GitHub 仓库 `Settings → Secrets and variables → Actions → Secrets` 中添加 4 个 Secret：
   - `ANDROID_KEYSTORE_BASE64`（上一步输出的 base64 字符串）
   - `ANDROID_KEYSTORE_PASSWORD`（keystore 密码）
   - `ANDROID_KEY_ALIAS`（如 `macauedge`）
   - `ANDROID_KEY_PASSWORD`（key 密码）

配置完成后，GitHub Actions 会自动切换为 `assembleRelease` 正式签名打包。
