# 台灣有影 · Taiuan

[![台灣有影](site/logo.png)](https://taiuan.lekawu.com/)

想把我那小小的島，做成小小的模型。記錄那些天天路過、偶爾才發現很美的日常，留給想念這座島的人，也分享給還沒來過的人。

[逛 150 件圖鑑](https://taiuan.lekawu.com/) · [轉一轉海線小鎮](https://taiuan.lekawu.com/town/) · [遊戲間](https://taiuan.lekawu.com/games/) · [作者與名字的故事](https://taiuan.lekawu.com/author/)

[![台灣海線小鎮的早市、街屋、車站與漁港](site/poster.jpg)](https://taiuan.lekawu.com/town/)

150 件台灣日常 3D 模型。每一件都從實物照片觀察出發，重新設計輪廓、比例、材質和顏色。辨識的線索藏在生活用品本身，例如藍白拖的雙色鞋底、收錄音機的窄窗和按鍵。全套以程式建模，使用 AI 輔助，未匯入第三方模型或照片貼圖。

## 從哪裡開始

| 想做的事 | 下載或開啟 |
| --- | --- |
| 先挑一件 | [藍白拖](https://taiuan.lekawu.com/#14) · [巷口早餐店](https://taiuan.lekawu.com/#32) · [收錄音機](https://taiuan.lekawu.com/#49) · [漁船](https://taiuan.lekawu.com/#69) |
| 放進自己的場景 | [150 個獨立 GLB 壓縮檔](https://github.com/leka-wu/taithree/releases/latest/download/Taiuan-GLB.zip) · [逐件取用](GLB/) |
| 編輯全部模型的零件 | [模型圖鑑 Blender](https://github.com/leka-wu/taithree/releases/latest/download/Taiwan_Everyday_150.blend) |
| 取得完整小鎮 | [小鎮 GLB](https://github.com/leka-wu/taithree/releases/latest/download/Coast.glb) · [小鎮 Blender](https://github.com/leka-wu/taithree/releases/latest/download/Coast.blend) |
| 看靜態圖片 | [150 件總覽](https://github.com/leka-wu/taithree/releases/latest/download/Taiuan-150.png) · [小鎮全景](Coast.png) · [各件算圖](Previews/) |
| 整套離線使用 | [全套 ZIP](https://github.com/leka-wu/taithree/releases/latest/download/Taiuan-150.zip)，包含前述模型檔、算圖、程式、授權與兩份獨立 HTML |
| 了解造型由來 | [實物參考與造型筆記](實物參考與造型筆記.md) · [模型資料與 SHA-256](catalog.json) |

## 遊戲間

[![台灣造山運動、辦桌大亂鬥、台灣疊疊樂、海線小鎮揣物件](site/games/arcade.jpg)](https://taiuan.lekawu.com/games/)

- [台灣造山運動](https://taiuan.lekawu.com/games/forge/)　從台灣山勢開始，或按「重新造島」選平坦小島。拖曳擠出山脈和峽谷，點高處降雨、讓火山噴發，種樹、蓋山屋，再畫條鐵路讓火車通車。拖海面可以轉動視角，雙指或滾輪縮放。按「下載 GLB」就能帶走這座島的 3D 模型，火車會停在下載當下的位置。海面、雲與船僅在遊戲裡出現。
- [辦桌大亂鬥](https://taiuan.lekawu.com/games/brawl/)　8 道小吃、3 個場地、10 種道具。90 秒內把對手撞出場。手機可單人操作，電腦可單人或兩人共用鍵盤，其餘位置由電腦補滿四人。場地長寬各加大 65%。小吃各自有重量、抓地力與彈性，正面衝撞、斜擦和撞上另一名對手的結果都不同。開場就能叫小黃，記得自己也要閃。
- [台灣疊疊樂](https://taiuan.lekawu.com/games/stack/)　在加長的發財車和拖車上排貨。點一下或拖曳決定位置，放手後還能微調，按「放下」才會落下。鍵盤用左右鍵移動、R 旋轉、空白鍵放下。150 種物品會重複出現。
  - **自由疊**　左右有護欄，沒有時間或件數上限。倒了可以接著疊。鏡頭會跟著塔頂上升，按「看全景」可看整座塔。
  - **挑戰模式**　兩側沒有護欄，每疊四件會遇上梅雨、颱風、急煞或地震，掉三件收工。兩種模式分開記錄，遊戲間顯示兩者最高件數。
- [海線小鎮・揣物件](https://taiuan.lekawu.com/games/find/)　慢慢找 8 件，或挑戰 90 秒。62 件物品中有 37 件可聽教育部辭典原音，其餘搭配圖片、台語漢字與台羅。按一次提示移近，再按一次畫圈。廟埕還藏了一個紅包。

| 辦桌 | 移動 | 衝撞 | 絕招 | 叫車或用道具 |
| --- | --- | --- | --- | --- |
| 1P | WASD | 空白鍵 | E | Q |
| 2P | 方向鍵 | Enter | / | . |

遊戲支援[台語介面](https://taiuan.lekawu.com/games/?lang=nan)，請使用支援 WebGL 2 的瀏覽器。島嶼和各款遊戲的最佳成績都保存在目前的瀏覽器。清除網站資料會一併清除紀錄。完整 ZIP 內含遊戲原始碼，依下方「預覽網站」啟動本機伺服器後，開啟 `http://127.0.0.1:8000/games/`。離線圖鑑內的遊戲入口會連到線上版，播放辭典原音也需連網。

## 授權與署名

- 模型、場景、算圖和圖鑑內容採 [CC BY 4.0](LICENSES/CC-BY-4.0.txt)。可修改、商用及再散布。分享時保留署名，附來源與授權連結，並註明修改。[複製署名範例](ATTRIBUTION.md)。
- 網站、檢視器與獨立建置工具採 [MIT](LICENSES/MIT.txt)。使用 Blender Python API 的程式採 [GPL-3.0-or-later](LICENSES/GPL-3.0-or-later.txt)。各部分適用範圍見[完整說明](LICENSE.md)。
- 參考照片、商標及其他第三方權利不在本授權範圍。素材按現狀提供，不提供保證。

## 海線小鎮與模型圖鑑

小鎮收錄 01–60 號物件，另有 68 號區間車和 69 號漁船，共 62 件。鐵路、市集、碼頭、海堤與燈塔等是額外製作的場景。物件採用方便觀察的玩具比例。可拖曳旋轉、滾輪或雙指縮放，以滑鼠右鍵或雙指平移。從索引找小物，選取後按立方體圖示可單獨檢視，按首頁圖示回全景。

圖鑑按類型分類，可用名稱、編號搜尋。開啟物件就能旋轉、縮放、複製連結或下載。刈包、彰化肉圓和花生豬血糕還能選擇不加香菜，連結和下載會跟著改變。例如[不加香菜的刈包](https://taiuan.lekawu.com/#59-plain)。

完整 ZIP 解壓後，將「海線小鎮.html」與「台灣有影.html」放在同一個資料夾。可用支援 WebGL 2 與 DecompressionStream 的瀏覽器離線開啟。作者頁與外部連結需連網。小鎮和圖鑑會配合系統的「減少動態效果」設定。

## 台語版

[台語圖鑑](https://taiuan.lekawu.com/?lang=nan) 和[華語圖鑑](https://taiuan.lekawu.com/?lang=zh)共用同一組模型。切換語言會一併切換 150 則故事、分類、操作說明、小鎮和作者頁。單件頁可以直接換語言，保留原本的角度和香菜選擇。台語版複製的網址會附上 `?lang=nan`，例如[紅包佮金元寶](https://taiuan.lekawu.com/?lang=nan#50)。

`catalog.json` 的 `story` 是原本的華語文案，`taigi.story` 是同一件物品的台語故事。搜尋可跨語言查故事和名稱。台語故事是本計畫依原文改寫的生活短文，辭典連結與原音僅對應物件名稱或相關字詞。

## 台語名稱與讀音

圖鑑和小鎮的物件索引可切換華語與台語。搜尋接受原名、台語漢字或台羅，也可以省略聲調和連字號，輸入 `tshennangting` 就會找到[青紅燈](https://taiuan.lekawu.com/#140)。單件頁展開台語列就能查來源。台羅為本調，地區不同或連讀時，發音可能不同。

`catalog.json` 的 `taigi` 記錄物件常用名稱 `han`、台羅 `lo`、其他唸法 `variants` 和來源。以物件為主，省略部分顏色、場景與圖鑑暱稱。純羅馬字借詞如 `mài-kù` 沿用辭典寫法。

- `entry` 是教育部辭典的詞目或附錄，`example` 取自例句，`reference` 另有用例可查
- `phrase` 是圖鑑根據字詞與實物整理的描述，網站標為「台語組詞」
- `refs` 列出教育部[《臺灣台語常用詞辭典》](https://sutian.moe.edu.tw/zh-hant/)詞目編號和查詢名稱，`source` 是補充資料
- 有完整對應原音時，按喇叭會從教育部辭典播放原檔。音檔不隨下載包散布，離線版使用播放或查詢功能需連網

## 編輯檔案

- `GLB` 內的 150 個獨立檔案含材質，原點在底部中央。最長邊以公尺表示，屬於配置場景的建議尺寸。`Previews` 是對應的渲染圖。
- `Taiwan_Everyday_150.blend` 是 150 組可拆開編輯的模型。各件置於編號集合，選取父物件可整組移動。展示採接近等大的排列，欲恢復 GLB 的建議尺寸，可清除父物件旋轉，將三軸縮放一併設成該物件的自訂屬性 `GLB_scale`。
- `Coast.glb` 和 `Coast.blend` 提供小鎮的完整幾何與獨立擺位。Blender 版有相機和燈光，小鎮模型依地區分組。需要修改內部零件時，請用圖鑑的 Blender 檔。
- 建築主要製作外觀，車輛沒有綁定骨架。本套設計供數位場景使用，未針對實體列印檢查封閉性、壁厚或各部件的接合。

## 從原始碼重建

以下指令在 `Sources` 目錄執行。建模使用 Blender 5.2.2 及其內建 Python。請依系統設定調整 Blender 執行檔路徑。外部 Python 建立互動小鎮資料時需要 NumPy。模型、算圖和離線網頁輸出到 `Sources/pack`，不會更動原有成品。

```sh
blender -b --factory-startup --python make.py -- 57 121 146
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

### 遊戲模型和封面

遊戲使用已隨附的輕量模型。辦桌和疊疊樂以 Three.js 顯示 3D 物件，疊疊樂使用 Matter.js，以模型的側面凸包計算碰撞，凹陷處採簡化輪廓。材質影響重量、摩擦和回彈，重心由投影面積估算。揣物件直接使用海線小鎮的場景資料。只有要重新產生遊戲素材時才需要以下指令。請在專案根目錄執行，使用 Node.js 22、npm 與 Blender。

```sh
deps=$(mktemp -d)
npm install --ignore-scripts --prefix "$deps" meshoptimizer@0.22.0
NODE_PATH="$deps/node_modules" node Sources/game_models.cjs
blender -b --factory-startup --python Sources/game_covers.py
```

程式會讀取根目錄的 GLB，更新 `site/games/figures` 和四張 WebP 封面。原始下載模型不會改變。

### 造山運動的地形

台灣造山運動使用 `site/games/island.bin`。這是 [NOAA NCEI ETOPO 2022](https://doi.org/10.25921/fd45-gt74) 台灣區域的簡化高程，北方在上，241 × 361 格，每格約 1.2 公里，海面標為 0。造山遊戲再降低網格密度，方便即時編輯。山勢有誇張化，水流與植被依遊戲規則生成。地圖和匯出的模型僅供遊戲與創作，請勿用於登山導航。

專案已附地形。想重製時，下載 [N30E120 的 15 弧秒地表高程 GeoTIFF](https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N30E120_surface.tif)，在已安裝 Pillow 與 NumPy 的 Python 環境執行以下指令。

```sh
python3 Sources/game_terrain.py ETOPO_2022_v1_15s_N30E120_surface.tif
```

## 預覽網站

用 Python 3.9 以上版本在專案根目錄執行以下指令。建置會檢查模型編號、SHA-256 與縮圖。網站是純靜態檔案，可將輸出目錄部署到自己的網域根目錄。若自行架站，請先換掉站址、署名以外的品牌標示和建置程式中的自訂網域。

```sh
python3 build_site.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory .cloudflare/output/v0/workers/default/assets
```

瀏覽器開啟 `http://127.0.0.1:8000/`。變更模型後，如需更新網站，請同步更新根目錄 GLB、圖鑑資料與縮圖。小鎮使用 `Sources/town_data.py` 產生的 `town.gz`（放在 `site/coast.bin`）及 `town.json`（`site/town.js` 開頭的 `M` 資料）。

若要自動檢查四款遊戲，保持上述伺服器執行，在已安裝 Chrome 的電腦另開終端機，從專案根目錄執行以下指令。測試會操作鍵盤及模擬手機觸控，阻擋外部辭典請求以檢查無音訊時的遊戲流程。

```sh
deps=$(mktemp -d)
npm install --ignore-scripts --prefix "$deps" playwright-core
NODE_PATH="$deps/node_modules" node Sources/test_games.cjs 8000
NODE_PATH="$deps/node_modules" node Sources/test_mountains.cjs 8000
```
