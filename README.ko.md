# 디지털 인사장 · Digital Greeting Card

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b>
</p>

PC와 모바일 브라우저에서 바로 넘겨볼 수 있는 3D 팝업북 디지털 인사장입니다. 종이 넘김 물리 효과, 페이지별 입체 장치, 폴더블 스마트폰 달력, 브라우저에서 실시간으로 합성하는 효과음과 오르골 멜로디가 들어 있습니다.

- **온라인 체험 (데모 영상 시청 + 3D 책 직접 넘기기)**: <https://writeze.github.io/digital-greeting-card/start.html?lang=ko>
- **실시간 맞춤 공방 (페이지별 문구 편집·드래그 스티커·미니멀 모드·링크 바로 공유)**: <https://writeze.github.io/digital-greeting-card/studio.html?lang=ko>
- **데모 영상**: [템플릿 및 기능 요약 (48초)](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [기념일 전체 시연 (76초)](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

<p align="center">
  <img src="docs/demo-flip.gif" alt="3D 팝업북 데모" width="720" />
</p>

| 실시간 공방 & Clawd 메뉴 | 미니멀 모드 (`?minimal=1`) |
|---|---|
| ![실시간 공방](docs/preview-studio.jpg) | ![미니멀 모드](docs/preview-minimal.jpg) |

## 무엇인가요?

엔진, 테마, 콘텐츠 설정을 깔끔하게 분리한 프론트엔드 디지털 카드 템플릿입니다.

- **3D 코드를 직접 짤 필요 없음**: 종이 휘어짐, 입체 팝업, 조명, 마우스/트랙패드/모바일 터치 제스처, 효과음과 오르골 합성이 모두 `src/`에 구현되어 있습니다.
- **설정 파일 하나로 내용 교체**: 이름, 글, 사진, 캐릭터 일러스트, 달력 날짜, 색상 테마, 마지막 오르골 곡을 `content/*.js`에서 바꿉니다.
- **오프라인 단일 HTML로 저장**: 약 9 MB의 단일 파일로 묶어 외부 폰트나 음원 없이 바로 전달하거나 무료 정적 호스팅에 올릴 수 있습니다.

## 무엇을 만들 수 있나요?

- **기념일 카드** (`content/anniversary.js`): 기념일 카운트다운 폴더블 달력, 8-bit 채팅, 폴라로이드와 스펙표, 발표 슬라이드, 촛불 불기, 오리지널 기념일 오르골.
- **생일 카드** (`content/birthday.js`): 생일 달력, 추억 밈, 마이크 또는 길게 누르기로 촛불 끄기, 생일 축하 오르골.
- **그 밖의 작은 책**: 졸업 축하, 새해 인사장, 여행 기록, 미니 포트폴리오.

기본 데모 2종은 가상의 이야기와 오리지널 일러스트로 만들어졌으며 개인정보가 없습니다.

## 두 가지 진행 방식: 빠르게 적용 / 원하는 대로 커스터마이징

- **빠르게 적용**: 기념일 또는 생일 중 하나를 고르고 이름, 날짜, 사진 1장, 짧은 문구, 테마만 바꿔 바로 HTML로 묶어 보낼 수 있습니다.
- **원하는 대로 커스터마이징**: 원하는 화풍과 색감(그림책, 픽셀, 선화, 필름 사진, 페이퍼크래프트, 네온, 미니멀, 만화 등)을 먼저 고르고, 실제 사진·스마트폰 스크린샷·반려동물이나 인물 누끼를 넣으며, 페이지별 장치를 남기거나 빼거나 새로 추가(흔들어 눈 내리기, 봉투 편지, 여러 장의 폴라로이드, 음성 메시지 등)할 수 있습니다.

AI 코딩 어시스턴트와 함께 작업할 때는 먼저 [AGENTS.md](AGENTS.md)를 읽게 하세요. 빠르게 만들지, 자세히 커스터마이징할지 먼저 물어본 뒤 상황에 맞는 2~3가지 방향을 제안합니다. 스타일 참고 키워드, 배색표, 인터랙션 예시 문장, 무료 참고 사이트는 [docs/风格与配色参考.md](docs/风格与配色参考.md)에 정리되어 있습니다.

## 바꿀 수 있는 항목

| 항목 | 위치 | 내용 |
|---|---|---|
| **텍스트** | `content/*.js` | 표지 문구, 목차, 채팅, 사진 스펙표, 슬라이드 7장, 소원, 뒷표지 |
| **사진·캐릭터** | `assets/` + `content/*.js` | 사진, 발표자, 4가지 포즈 캐릭터, 표지 원형 창(2인 / 1인 / 사진) |
| **폴더블 폰** | `pages.intro.phone` / `assets.phone` | 지정 날짜 달력과 카운트다운 자동 생성, 가로 스크린샷 교체 또는 `null`로 숨김 가능 |
| **테마** | `theme` / `themes/index.js` | 기본 7종(`christmas`, `newyear`, `travel`, `winter`, `spring`, `summer`, `autumn`), 복제해 직접 조색 가능 |
| **사운드** | `pages.finale.tune` / `src/play.js` / `assets/sfx/` | 책 놓는 소리·버튼·벨은 녹음, 책장 넘기는 소리·BGM·8-bit 효과음·웃음소리·오르골은 Web Audio 실시간 합성 |
| **제스처·모바일** | `src/main.js` | PC 마우스/트랙패드 및 모바일 스와이프·핀치 줌 지원. 자세한 내용은 [docs/可替换清单.md](docs/可替换清单.md) 참고 |

![모바일 세로 데모](docs/preview-mobile.jpg)

## 로컬 미리보기

필요 환경: Python 3, Node.js 18+, Chrome(패키징용).

```bash
python3 tools/serve.py . 8791
```

<http://localhost:8791/start.html> 또는 <http://localhost:8791/>을 엽니다(`?book=birthday`, `?theme=spring`, `?slots` 지원).

## 단일 HTML 파일로 패키징

```bash
npm install
node tools/bake.mjs --book=anniversary
node tools/pack.mjs --book=anniversary
```

`build/anniversary.html`이 생성됩니다(생일 버전은 `--book=birthday`, 둘 다 빌드는 `npm run build`). 파일을 바로 보내거나 GitHub Pages, Cloudflare Pages, Netlify, Vercel에 올려 공유할 수 있습니다.

## 라이선스

코드와 기본 일러스트는 MIT 라이선스([LICENSE](LICENSE))를 따릅니다. 서드파티 및 소품 출처는 [NOTICE-ASSETS.md](NOTICE-ASSETS.md)를 확인하세요.
