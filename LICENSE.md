# 台灣有影 授權說明

© 2026 樂咖 / Leka Wu · [專案網站](https://taiuan.lekawu.com/)

本專案依內容分別授權。從網站下載單一物件、從 GitHub 取得原始檔，或使用發行包中的同一份素材，適用相同條款。

| 內容 | 授權 | 使用與分享 |
| --- | --- | --- |
| 150 件模型、海線小鎮、GLB、Blender 模型檔、算圖、縮圖、圖鑑資料、造型筆記與技術文件 | [CC BY 4.0](LICENSES/CC-BY-4.0.txt) | 可修改、商用、再散布及轉售。公開分享時依條款署名、附來源和授權連結，並註明修改。可直接使用[署名範例](ATTRIBUTION.md)。 |
| 本專案的網站、圖鑑與小鎮檢視器程式、獨立建置工具 | [MIT](LICENSES/MIT.txt) | 可商用及修改。散布程式副本或其重要部分時，須保留著作權與授權聲明。 |
| 直接或透過模組使用 Blender Python API 的建模、場景、渲染及驗證腳本 | [GNU GPL 第 3 版或更新版本](LICENSES/GPL-3.0-or-later.txt) | 可商用及修改。散布時須依 GPL 保留聲明並附條款，修改版須標明變更與日期，散布執行檔時須依條款提供對應原始碼。 |

## 遊戲間

- 四款遊戲與遊戲間的自製網頁程式、`Sources/game_terrain.py` 與 `Sources/game_models.cjs` 採 MIT。遊戲用的簡化模型由本專案 GLB 減面、合併並壓縮而成，與原始模型及遊戲封面同採 CC BY 4.0。封面算圖程式 `Sources/game_covers.py` 採 GPL-3.0-or-later。
- 「台灣造山運動」匯出 GLB 中本專案的原創美術同採 CC BY 4.0，檔案內附署名與地形來源。玩家自行創作的部分由玩家自行決定如何授權。
- `site/games/island.bin` 取自 [NOAA NCEI 的 ETOPO 2022 地形資料](https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.dem%3Aetopo_2022)（CC0 1.0）。本專案擷取台灣周邊、重新取樣並遮罩海面。遊戲內另會改變高度與配色。地形來源為 NOAA National Centers for Environmental Information (2022), [ETOPO 2022 15 Arc-Second Global Relief Model](https://doi.org/10.25921/fd45-gt74), NOAA National Centers for Environmental Information, accessed 2026-12-17.
- 隨附的 Three.js 0.170.0 與 Matter.js 0.20.0 由各自作者以 MIT 授權。原文分別收錄在 `site/games/vendor/three-LICENSE.txt` 和 `site/games/vendor/matter-js-LICENSE.txt`。

## 台語資料

台語用字及讀音參考中華民國教育部[《臺灣台語常用詞辭典》](https://sutian.moe.edu.tw/zh-hant/)。辭典文字及音檔依教育部[版權聲明](https://sutian.moe.edu.tw/zh-hant/piantsip/pankhuan-singbing/)所列 [CC BY-ND 3.0 TW](https://creativecommons.org/licenses/by-nd/3.0/tw/) 授權。本站提供詞條連結，按播放鍵時連線至辭典播放原音。圖鑑自行組成的名稱已標示，其他引用來源依各自的授權條款。上述第三方內容不納入本站的 CC BY 4.0 授權。

## 如何判斷範圍

- 網站和離線 HTML 內的模型、圖片與圖鑑文字採 CC BY 4.0，檢視器程式碼採 MIT。這項區分也適用於壓縮、內嵌或轉檔後的內容。
- `Sources/` 下的 `join_town.py`、`town_data.py`、`webpages.py` 採 MIT。其餘使用 Blender 的 Python 腳本採 `GPL-3.0-or-later`。只取用模型或算圖時，適用上表的素材授權。
- 本專案使用 AI 輔助製作。授權限於本專案有權授予的權利，包括受保護的人類創作。對於公眾領域內容、不受著作權保護的部分及依法允許的利用，這些條款不增加限制。
- 參考連結中的第三方照片及文章由各權利人管理。商標、專利等權利未包含在素材授權中。請勿暗示樂咖或其他權利人為你的作品背書。

各項內容依授權條款按現狀提供，不提供保證。完整條款請參閱上表連結。其他套件與授權條款原文各依其權利人的規定。

目前未開放社群投稿。使用者仍可依上述授權自行改作及分享。
