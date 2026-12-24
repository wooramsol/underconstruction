# wooramsol.com — 사이트 작업 기준

Ramsol's Repository 포트폴리오 사이트의 기본 규칙입니다. 새 프로젝트를 추가하거나 사이트를 수정할 때 이 문서를 기준으로 합니다. (사람이든 AI든 작업 전에 먼저 읽어주세요.)

GitHub Pages로 배포됩니다. `main` 브랜치에 push하면 wooramsol.com에 1~2분 안에 반영됩니다. 로컬 폴더와 GitHub는 항상 같은 상태로 유지합니다.

---

## 1. 이미지 기준

### 상세 페이지 이미지 (`프로젝트폴더/1.webp, 2.webp …`)

- **크기: 가로 최대 1200px, 세로 최대 1600px** (비율 유지, 이보다 작으면 그대로)
- **형식: WebP, 품질 82**
- 사진 회전 정보(EXIF)는 저장 전에 반영합니다.
- 파일명은 `1.webp`부터 순서대로 붙입니다. 상세 페이지에 이 순서대로 배치됩니다.

**왜 1200px인가:** 상세 페이지는 데스크톱 2열 Masonry, 모바일 1열입니다.

| 화면 | 이미지 표시 폭 | 픽셀 밀도 | 필요한 해상도 |
|---|---|---|---|
| 데스크톱 2열 | 약 490px | 2배 (레티나) | 약 980px |
| 모바일 1열 | 약 370px | 3배 (아이폰) | 약 1110px |

두 경우를 다 덮고 약간의 여유를 둔 값이 1200px입니다.
**레이아웃을 바꾸면 이 기준도 다시 계산해야 합니다.** 예를 들어 데스크톱을 1열(최대 1000px)로 바꾸면 약 2000px가 필요하고, 3열로 바꾸면 1200px도 넉넉합니다.

### 메인페이지 썸네일 (`프로젝트폴더/t_1.webp …`)

- 메인 이미지로 쓰는 원본마다 **높이 600px** 썸네일을 `t_` 접두어로 따로 만듭니다. 품질은 80입니다.
- 화면에는 높이 300px로 보이므로 레티나에서도 선명합니다.
- `index.html`의 `THUMBS` 목록에 `'폴더/원본.webp': ['폴더/t_원본.webp', 가로, 600]` 형식으로 등록합니다. 원본 대신 썸네일이 로드되고, 크기 정보 덕분에 로딩 중에 화면이 밀리지 않습니다.

### 메인 영상 (자동재생)

- **형식: mp4 (H.264), 무음, 높이 600px, 30fps, CRF 30**, `+faststart`
- 길이는 보통 앞 30초입니다. 짧은 영상은 끝까지 씁니다.
- 첫 장면을 `poster.webp`(높이 600px)로 같이 저장합니다. 영상이 로드되기 전이나 자동재생이 막힌 환경(예: 아이폰 저전력 모드)에서 이 이미지가 보입니다.
- 결과는 보통 0.4~1MB입니다. GIF는 쓰지 않습니다. 같은 길이면 10MB 이상 나옵니다.
- 영상은 화면에 들어올 때만 로드·재생되고, 화면 밖으로 나가면 일시정지합니다(`setupLazyVideos`).

```bash
ffmpeg -i 원본.mov -t 30 -an -vf "scale=-2:600,fps=30" -c:v libx264 -profile:v high \
  -pix_fmt yuv420p -crf 30 -preset slow -movflags +faststart 폴더/main.mp4
ffmpeg -ss 2 -i 원본.mov -frames:v 1 -vf "scale=-2:600" -q:v 80 폴더/poster.webp
```

---

## 2. 새 프로젝트 추가하기

1. 프로젝트 폴더를 만듭니다. 폴더 이름은 소문자와 밑줄을 씁니다(예: `ad_hoc_lamp`).
2. 이미지를 위 기준으로 변환해 넣습니다. 메인 이미지로 쓸 것은 `t_` 썸네일도 만듭니다.
3. 상세 페이지가 필요하면 **`_project_template.html`을 복사**해서 `폴더이름.html`로 만듭니다. 파일 이름에는 `.html`이 붙지만, 사이트 주소는 `.html` 없이 `wooramsol.com/폴더이름`으로 씁니다(아래 "주소 규칙" 참고).
   - 제목, 설명, 이미지 목록을 채웁니다.
   - 각 `<img>`에는 실제 `width`/`height`와 `loading="lazy"`를 넣습니다. Masonry 배치에 필요합니다.
4. `index.html`의 `projectData` 맨 위에 항목을 추가합니다.

```js
// 사이트 안의 상세 페이지로 이동하는 프로젝트
{ folder: 'ad_hoc_lamp', title: 'Ad Hoc Lamp', images: ['1.webp', '2.webp'], main: 0, desc: `본문` },

// 외부 링크(앱, 유튜브 등)로 이동하고 메인에 영상을 쓰는 프로젝트
{ folder: 'blinktype', title: 'BlinkType', link: 'https://…', images: ['main.mp4'],
  poster: 'poster.webp', mediaSize: [가로, 600], main: 0, desc: `본문` },
```

- `images`: 메인에 보일 이미지/영상 파일들
- `main`: 모바일에서 보여줄 대표 이미지의 순번(0부터)
- `link`: 있으면 썸네일 클릭 시 그 주소로 새 탭에서 이동하고, 없으면 `폴더이름`(상세 페이지)으로 이동합니다.
- `app: true`: 웹앱(예: RPS Machine)은 **새 탭으로 열립니다.** 웹앱 안에는 Back 버튼이 없으므로 원래 페이지를 남겨두기 위해서입니다. 이전·다음 프로젝트 링크에서도 빠집니다.
- `desc`: 줄바꿈은 `\n`입니다. 링크는 `<a href="…" target="_blank" rel="noopener">…</a>`로 넣습니다.
- 링크는 **주소를 그대로 노출하지 않고 문구 자체를 링크로** 씁니다. 본문 끝에 한 줄 띄우고 `<a href="…" target="_blank" rel="noopener">Demo</a>`처럼 씁니다.
- 다운로드는 `Download`, 설명 영상은 `How does it work`처럼 문구를 링크로 씁니다. 파일 종류(STL, CAD)는 적지 않습니다.
- **앱스토어 앱**은 본문 마지막 줄을 `앱이름 is now available on the App Store.`로 쓰고 `App Store`를 링크로 겁니다. 안드로이드도 있으면 `on the App Store and Google Play.`, 웹 버전이 있으면 다음 줄에 `You can also play it on the web.`(`on the web`이 링크)를 붙입니다. 문장 중간에 있는 링크라 메인 섬네일 옆 설명에도 그대로 보입니다(예: NoFakeCam, WordBaduk).
- 소리가 중요한 영상은 상세 페이지 `<video>`에 `data-sound`를 붙이면 가운데에 "🔊 Tap for sound" 버튼이 생깁니다(`gallery.js`).
- 상세 페이지 영상은 `src` 대신 **`data-src`**로 넣고 `autoplay` 없이 `preload="none"`, `style="aspect-ratio:가로/세로"`를 붙입니다. 화면에 들어올 때만 받아서 재생하고, 나가면 멈춥니다(`gallery.js`). 예:
  `<video data-src="폴더/1.mp4" poster="폴더/poster_1.webp" width="676" height="1200" muted loop playsinline preload="none" style="aspect-ratio:676/1200" data-sound aria-label="…"></video>`
- Adhocist Archive 영상은 소리 없이(`-an`) CRF 30으로 저장합니다. 화면에서 항상 음소거로 재생되기 때문입니다.

5. **`node build.js`를 실행합니다.** 상세 페이지들의 이전·다음 프로젝트 링크(`PROJECT-NAV`)도 메인 순서대로 함께 갱신됩니다. 메인페이지 프로젝트 목록을 `index.html`에 HTML로 미리 써 넣는 단계입니다. 검색엔진과 링크 미리보기가 JS 없이도 프로젝트를 읽을 수 있게 해줍니다. 빠뜨려도 화면은 정상으로 보이지만(JS가 다시 그림), 검색에는 옛 목록이 노출됩니다.
6. 상세 페이지를 만들었다면 **`og.jpg`**(1200×630, 대표 이미지를 잘라서 JPEG 품질 82)를 프로젝트 폴더에 넣고, **`sitemap.xml`**에 주소를 추가합니다(`https://wooramsol.com/폴더이름`, `.html` 없이).

### 공통 페이지 요소

- **글로벌 헤더**: 메인, 프로젝트 상세 페이지, Adhocist Archive, Guestbook, 404에는 상단 고정 헤더(제목 + 아이콘 📖 🎄 🛠️ 인스타그램; 인스타그램 아이콘은 주기적으로 통통 튑니다)가 있습니다. 마크업은 `build.js`의 `HEADER_ICONS`/`headerHTML`이 `<!-- GLOBAL-HEADER:START -->` 표시 사이에 써 넣고, 모양은 `header.css`입니다. 새 사이트 페이지에는 빈 표시(`<!-- GLOBAL-HEADER:START --><!-- GLOBAL-HEADER:END -->`)와 `/header.css`를 넣고 `node build.js`를 실행하세요.
- **오늘 방문자 수**: 헤더 아이콘 왼쪽 숫자(툴팁 Today's visitors). `/visitors.js`가 Firestore `visits/{YYYY-MM-DD}`(한국 시간)의 `n`을 브라우저당 하루 한 번 +1 하고 표시합니다. Firebase SDK 없이 REST API를 씁니다. 규칙은 +1만 허용합니다.
- **독립 프로젝트**(Grow your tree, RPS Machine, 외부 웹앱)에는 헤더를 넣지 않습니다. Guestbook은 자체 디자인을 유지하되 글로벌 헤더는 넣습니다.
- 프로젝트 페이지에서 헤더 제목을 누르면 메인의 그 프로젝트 위치로 돌아갑니다(`gallery.js` → `/#폴더이름`).
- 없는 주소는 `404.html`이 보여줍니다. 어느 깊이의 주소에서도 쓰이므로 이 파일 안의 경로는 모두 `/`로 시작해야 합니다.

### 주소 규칙 (`.html` 숨기기)

- 사이트 안의 모든 링크, `canonical`, `og:url`, `sitemap.xml`은 **`.html` 없는 주소**를 씁니다. 예: `href="zippo_candle"`, `https://wooramsol.com/zippo_candle`
- 메인으로 돌아가는 링크는 `href="/"`, 절대 주소는 `https://wooramsol.com/`입니다(`index.html` 쓰지 않기).
- GitHub Pages가 `/폴더이름` 요청에 `폴더이름.html`을 자동으로 보여줍니다. 같은 이름의 이미지 폴더가 있어도 괜찮습니다.
- 예전 `.html` 주소도 계속 열리므로 이미 공유된 링크는 깨지지 않습니다.
- 모든 페이지 `<head>`에 주소 정리 스크립트(`show clean URLs`)가 있어서, 예전 주소(`/index.html`, `/zippo_candle.html`)로 들어와도 주소창에는 `/`, `/zippo_candle`로 바뀌어 보입니다. 템플릿에도 들어 있으니 새 페이지에서 지우지 마세요.

---

## 3. SEO 기준

목표는 **이름 검색 시 이 사이트가 뜨는 것**입니다. 키워드: Ramsol, Ramsol Jeong, wooramsol, 람솔, 정우람솔, 우람솔, Inventor, Product Designer.

- **메인페이지**: 제목·설명·Open Graph·`Person` 구조화 데이터(JSON-LD, 이름 별칭과 SNS 링크 포함)가 들어 있습니다. SNS 계정이 늘면 JSON-LD의 `sameAs`에 추가합니다.
- **모든 페이지 `<head>`**: `viewport`, `description`, `canonical`, `og:*`(이미지는 `og.jpg`), 파비콘. 제목 형식은 `프로젝트명 — Ramsol Jeong (정우람솔), Product Designer`입니다.
- **이미지 alt**: `프로젝트명 by Ramsol Jeong — image N`
- **`sitemap.xml` / `robots.txt`**: 새 페이지를 만들면 sitemap에 추가합니다.
- **검색엔진 등록**: Google Search Console과 네이버 서치어드바이저에 `https://wooramsol.com/sitemap.xml`을 제출해둡니다.

---

## 4. 레이아웃 규칙

- **글꼴:** 모든 페이지가 Pretendard를 씁니다. 외부 CDN이 아니라 사이트 안의 `/fonts/pretendard/`에서 제공합니다(SIL OFL 1.1, `LICENSE.txt`). 페이지에는 `<link rel="stylesheet" href="/fonts/pretendard/pretendardvariable-dynamic-subset.css" media="print" onload="this.media='all'">`을 넣습니다. 글자 묶음별로 나뉘어 있어서 페이지에 쓰인 글자의 파일만 받습니다.

- **메인페이지 (데스크톱):** 이미지(높이 300px) 옆에 텍스트가 붙습니다. 텍스트는 남은 폭에 맞춰 줄이 바뀝니다. 텍스트 칸이 220px보다 좁아지면 이미지가 비율을 유지하며 작아집니다. 텍스트가 이미지 아래로 내려가거나 화면 밖으로 나가지 않습니다.
- **메인페이지 (모바일, 폭 850px 이하):** 대표 이미지 1장 → 텍스트, 세로 1열입니다.
- **상세 페이지:** 데스크톱은 2열 Masonry(`gallery.css` + `gallery.js`)로, 위에서부터 읽는 순서를 유지합니다. 모바일(폭 600px 이하)은 1열입니다.
- 폰트는 Arial(시스템 폰트)입니다. `fonts/`의 Coral Pixels는 보관용이고 현재 쓰지 않습니다.

---

## 5. 소프트웨어 프로젝트

앱 자체는 각자의 GitHub 레포에서 관리하고 GitHub Pages로 배포합니다(예: `wooramsol/blinktype`). 이 사이트에는 썸네일·영상과 소개 글만 두고, `link`로 앱 주소에 연결합니다.

---

## 6. 보안 메모

- Guestbook(예전 Open Diary, `guestbook.html`) 글·댓글은 화면에 넣기 전에 `escapeHtml`로 처리합니다. 사용자 입력을 `innerHTML`에 그대로 넣지 않습니다.
- Guestbook의 삭제·수정은 Firestore 규칙으로 막혀 있습니다. 삭제는 Firebase 콘솔에서 합니다.
- 개인 문서(신분증 등) 이미지는 이 레포에 올리지 않습니다. 레포는 공개되어 있고 git 기록에도 남습니다.
- 외부 링크에는 항상 `rel="noopener"`를 붙입니다.
