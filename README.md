# 島嶼有影 · Taiwan Everyday 3D

**小鎮是想像的，日子是真的。**

台語「[有影](https://sutian.moe.edu.tw/zh-hant/su/2555/)」讀作 ū-iánn，意思是「真的」。從門口的藍白拖到巷口早餐店，轉一轉模型，看看光影裡有多少你記得的日常。

[轉一轉海線小鎮](https://taithree.lekawu.com/) · [逛百件圖鑑](https://taithree.lekawu.com/gallery/) · [下載與授權](https://taithree.lekawu.com/about/) · [樂咖 / Leka Wu](https://lekawu.com/)

[![台灣海線小鎮的早市、街屋、車站與漁港](site/poster.jpg)](https://taithree.lekawu.com/)

100 件台灣日常 3D 模型。每一件都從實物照片觀察出發，重新設計輪廓、比例、材質和顏色。辨識的線索藏在生活用品本身，例如藍白拖的雙色鞋底、收錄音機的窄窗和按鍵。全套以程式建模，使用 AI 輔助，未匯入第三方模型或照片貼圖。

## 從哪裡開始

| 想做的事 | 下載或開啟 |
| --- | --- |
| 先挑一件 | [藍白拖](https://taithree.lekawu.com/gallery/#14) · [巷口早餐店](https://taithree.lekawu.com/gallery/#32) · [收錄音機](https://taithree.lekawu.com/gallery/#49) · [漁船](https://taithree.lekawu.com/gallery/#69) |
| 放進自己的場景 | [100 個獨立 GLB 壓縮檔](https://github.com/leka-wu/taithree/releases/latest/download/TaiThree-GLB.zip) · [逐件取用](GLB/) |
| 編輯全部模型的零件 | [百件圖鑑 Blender](https://github.com/leka-wu/taithree/releases/latest/download/Taiwan_Everyday_100.blend) |
| 取得完整小鎮 | [小鎮 GLB](https://github.com/leka-wu/taithree/releases/latest/download/Coast.glb) · [小鎮 Blender](https://github.com/leka-wu/taithree/releases/latest/download/Coast.blend) |
| 看靜態圖片 | [百件總覽](https://github.com/leka-wu/taithree/releases/latest/download/TaiThree-100.png) · [小鎮全景](Coast.png) · [各件算圖](Previews/) |
| 整套離線使用 | [全套 ZIP](https://github.com/leka-wu/taithree/releases/latest/download/TaiThree-100.zip)，包含前述模型檔、算圖、程式、授權與兩份獨立 HTML |
| 了解造型由來 | [實物參考與造型筆記](實物參考與造型筆記.md) · [模型資料與 SHA-256](catalog.json) |

## 授權與署名

- 模型、場景、算圖和圖鑑內容採 [CC BY 4.0](LICENSES/CC-BY-4.0.txt)。可修改、商用及再散布。分享時保留署名，附來源與授權連結，並註明修改。[複製署名範例](ATTRIBUTION.md)。
- 網站、檢視器與獨立建置工具採 [MIT](LICENSES/MIT.txt)。使用 Blender Python API 的程式採 [GPL-3.0-or-later](LICENSES/GPL-3.0-or-later.txt)。各部分適用範圍見[完整說明](LICENSE.md)。
- 參考照片、商標及其他第三方權利不在本授權範圍。素材按現狀提供，不提供保證。

精細模型訂製、地方場景、品牌合作、建模工作坊及另議署名條件，歡迎[聯絡樂咖](https://lekawu.com/contact)。目前未開放社群投稿。

## 海線小鎮與百件圖鑑

小鎮收錄 01–60 號物件，另有 68 號區間車和 69 號漁船，共 62 件。鐵路、市集、碼頭、海堤與燈塔等是額外製作的場景。物件採用方便觀察的玩具比例。可拖曳旋轉、滾輪或雙指縮放，以滑鼠右鍵或雙指平移。從索引找小物，選取後按立方體圖示可單獨檢視，按首頁圖示回全景。

網站只在開啟模型時載入那一件 GLB，支援複製連結、複製署名、暫停旋轉及下載。小鎮和圖鑑會配合系統的「減少動態效果」設定。完整 ZIP 解壓後，可用支援 WebGL 2 與 DecompressionStream 的瀏覽器直接開啟「海線小鎮.html」與「百件3D圖鑑.html」。離線檔採用獨立檢視器，照片來源連結需連網。

## 編輯檔案

- `GLB` 內的 100 個獨立檔案含材質，原點在底部中央。最長邊以公尺表示，屬於配置場景的建議尺寸。`Previews` 是對應的渲染圖。
- `Taiwan_Everyday_100.blend` 是 100 組可拆開編輯的模型。各件置於編號集合，選取父物件可整組移動。展示採接近等大的排列，欲恢復 GLB 的建議尺寸，可清除父物件旋轉，將三軸縮放一併設成該物件的自訂屬性 `GLB_scale`。
- `Coast.glb` 和 `Coast.blend` 提供小鎮的完整幾何與獨立擺位。Blender 版有相機和燈光，小鎮模型依地區分組。需要修改內部零件時，請用百件合集。
- 建築主要製作外觀，車輛沒有綁定骨架。本套設計供數位場景使用，未針對實體列印檢查封閉性、壁厚或各部件的接合。
## 從原始碼重建

以下指令在 `Sources` 目錄執行。建模使用 Blender 5.2.2 及其內建 Python。請依系統設定調整 Blender 執行檔路徑。外部 Python 建立互動小鎮資料時需要 NumPy。輸出寫入 `Sources/pack`，不會更動原有成品。

```sh
blender -b --factory-startup --python make.py -- 49 68 100
blender -b --factory-startup --python make.py
blender -b --factory-startup --python collection.py
blender -b --factory-startup --python validate.py
blender -b --factory-startup --python town_base.py
python3 join_town.py
blender -b --factory-startup --python town_render.py
python3 town_data.py
python3 webpages.py
```

第一行可單獨試做指定編號。第二行重建全部模型與 PNG，若只需 GLB，可在指令最後加上 `-- norender`。最後一行從重建的 GLB、隨附的縮圖、網頁樣板與資料生成兩份離線 HTML。模型設計有變動時，請同步更新縮圖與圖鑑文字。

## 預覽網站

用 Python 3.9 以上版本在專案根目錄執行以下指令。建置會檢查模型編號、SHA-256 與縮圖。網站是純靜態檔案，可將輸出目錄部署到自己的網域根目錄。若自行架站，請先換掉站址、署名以外的品牌標示和建置程式中的自訂網域。

```sh
python3 build_site.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory .cloudflare/output/v0/workers/default/assets
```

瀏覽器開啟 `http://127.0.0.1:8000/`。變更模型後，如需更新網站，請同步更新根目錄 GLB、圖鑑資料與縮圖。小鎮使用 `Sources/town_data.py` 產生的 `town.gz`（放在 `site/coast.bin`）及 `town.json`（`site/town.js` 開頭的 `M` 資料）。
