# 島嶼漫遊 Taiwan Travel — 台灣特色景點行銷與行程規劃網站

純靜態網站（無需 build step），可直接部署到 **GitHub Pages**。

## 功能
- **行銷首頁**：Hero、特色賣點、4 條精選路線（一鍵加入規劃器）、行動呼籲。
- **景點探索**：14 個真實台灣景點（北/中/南/東/離島），搜尋、區域/分類篩選、排序；每景點含簡介、建議停留時間、預估花費（估算）、最佳季節/提醒、真實照片、Google Maps 連結。
- **數據儀表板**：統計卡、各地區景點數與平均花費、分類平均停留時間、季節分布、區域×分類交叉表；篩選條件改變即時連動（純 CSS 長條圖，無 CDN 依賴）。
- **行程規劃器**：加入/移除景點、增減天數、同日上移/下移排序、自動計算總景點數/時間/花費、localStorage 自動保存、清空、複製行程文字、列印（print stylesheet）。
- **分享行程連結（線上顯示）**：按「複製分享連結」產生 `index.html#trip=<base64url 編碼的行程 JSON>`；別人開啟連結即在線上以唯讀模式查看完整行程，可一鍵「複製為我的行程」再編輯。複製成功有提示訊息。
- **後台管理**（`admin.html`）：登入/登出、儀表板（用戶總數、行程總數、熱門景點排行、區域分布、用戶偏好分布）、用戶資料搜尋/新增/編輯/刪除、前台儲存的行程紀錄檢視。

## 後台示範帳號（重要）
- 帳號：`admin`　密碼：`admin123`
- ⚠️ GitHub Pages 是純靜態託管，沒有伺服器與資料庫。後台登入驗證與用戶/行程資料皆以瀏覽器 localStorage / sessionStorage 實作，資料只存在該瀏覽器，**不是正式安全認證**，僅供示範與試用，請勿存放真實敏感資料。正式產品需改接後端 API 與資料庫。

## 檔案
| 檔案 | 說明 |
|---|---|
| `index.html` | 前台（首頁/景點/儀表板/規劃器） |
| `admin.html` | 後台登入與管理頁 |
| `styles.css` | 全站樣式（含響應式與列印樣式） |
| `data.js` | 14 個景點資料（含遠端圖片 URL 與授權資訊） |
| `app.js` | 前台邏輯（篩選/儀表板/規劃/分享編碼） |
| `admin.js` | 後台邏輯（登入/用戶 CRUD/統計） |
| `assets/` | 景點照片本機備份（已壓縮；部署版引用 Wikimedia 遠端 URL，避免 binary 上傳限制） |
| `.github/workflows/pages.yml` | GitHub Actions 部署 GitHub Pages |

## 部署到 GitHub Pages
1. 把本資料夾內容推到 GitHub repo（`index.html` 在 repo 根目錄）。
2. Repo → Settings → Pages → Build and deployment → Source 選 **GitHub Actions**。
3. Push 到 `main` 後，workflow 會自動以 `actions/configure-pages`、`upload-pages-artifact`、`deploy-pages` 發布。
4. 本機預覽：`python3 -m http.server 8000` 後開 `http://localhost:8000`。

## 分享連結格式
`https://<你的帳號>.github.io/<repo>/#trip=<base64url>`，其中編碼內容為 JSON：`{"v":1,"title":"行程名稱","days":[["taipei101","jiufen"],["sunmoon"]]}`（days 為每天的景點 id 陣列）。

## 圖片來源與授權
景點照片皆為真實攝影，來自 Wikimedia Commons，部署版直接引用 `upload.wikimedia.org` 穩定連結，`assets/` 為本機備份。依各圖授權標示作者與授權：

| 景點 | 來源檔案（Wikimedia Commons） | 作者 | 授權 |
|---|---|---|---|
| 台北101 | [Taipei_Taiwan_Taipei-101-Tower-01.jpg](https://commons.wikimedia.org/wiki/File:Taipei_Taiwan_Taipei-101-Tower-01.jpg) | CEphoto, Uwe Aranas | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| 九份老街 | [Jiufen_Old_Street_01.jpg](https://commons.wikimedia.org/wiki/File:Jiufen_Old_Street_01.jpg) | Kabacchi | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| 野柳地質公園 | [20190415_Yehliu_geopark-1.jpg](https://commons.wikimedia.org/wiki/File:20190415_Yehliu_geopark-1.jpg) | Balon Greyjoy | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| 日月潭 | [Sun_Moon_Lake,_2016-09-11.jpg](https://commons.wikimedia.org/wiki/File:Sun_Moon_Lake,_2016-09-11.jpg) | Alankang | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| 高美濕地 | [Gaomei_Wetland_Huang_Chung_Yu_02.jpg](https://commons.wikimedia.org/wiki/File:Gaomei_Wetland_Huang_Chung_Yu_02.jpg) | 黃中佑 Huang Chung Yu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| 阿里山 | [Sunrise_in_Alishan_20150202.jpg](https://commons.wikimedia.org/wiki/File:Sunrise_in_Alishan_20150202.jpg) | Suicasmo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| 清境農場 | [Evergreen_grassland.jpg](https://commons.wikimedia.org/wiki/File:Evergreen_grassland.jpg) | Extremes Tim from Taiwan | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| 安平古堡 | [%E8%87%BA%E5%8D%97%E5%B8%82%E5%AE%89%E5%B9%B3%E5%8D%80%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1%E8%88%87%E8%87%BA%E7%81%A3%E5%9F%8E%E6%AE%98%E8%B9%9F.jpg](https://commons.wikimedia.org/wiki/File:%E8%87%BA%E5%8D%97%E5%B8%82%E5%AE%89%E5%B9%B3%E5%8D%80%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1%E8%88%87%E8%87%BA%E7%81%A3%E5%9F%8E%E6%AE%98%E8%B9%9F.jpg) | Lin Wen Hung | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| 駁二藝術特區 | [202407_Buntings_of_the_Pier-2_Art_Center,_Kaohsiung.jpg](https://commons.wikimedia.org/wiki/File:202407_Buntings_of_the_Pier-2_Art_Center,_Kaohsiung.jpg) | Jonashtand | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| 鵝鑾鼻燈塔（墾丁） | [Eluanbi_Lighthouse_02.jpg](https://commons.wikimedia.org/wiki/File:Eluanbi_Lighthouse_02.jpg) | Bernard Gagnon | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| 太魯閣峽谷 | [Taiwan_2009_HuaLien_Taroko_Gorge_Biking_PB160057.jpg](https://commons.wikimedia.org/wiki/File:Taiwan_2009_HuaLien_Taroko_Gorge_Biking_PB160057.jpg) | Tom Cheng | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| 三仙台 | [Sansiantai_Bridge_02.jpg](https://commons.wikimedia.org/wiki/File:Sansiantai_Bridge_02.jpg) | Bernard Gagnon | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| 澎湖跨海大橋 | [Penghu_Great_Bridge_20150619.jpg](https://commons.wikimedia.org/wiki/File:Penghu_Great_Bridge_20150619.jpg) | 翁維德 (Wei-Te Wong) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| 金門莒光樓 | [Juguang_Tower.jpg](https://commons.wikimedia.org/wiki/File:Juguang_Tower.jpg) | David.C.LOK | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

花費與停留時間為行程規劃估算，非官方票價，出發前請確認景點官方公告（開放時間、道路與步道狀況、潮汐等）。
