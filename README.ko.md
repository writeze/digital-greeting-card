# 디지털 인사장 · Digital Greeting Card

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b>
</p>

<p align="center">
  <a href="https://writeze.github.io/digital-greeting-card/docs/intro-en.mp4"><img src="docs/demo-flip.gif" alt="iPhone Duo에서 펼친 영어판 크리스마스 책" width="720" /></a>
  <br><sub>그림을 누르면 소개 영상 (53초, 영어)</sub>
</p>

PC와 모바일 브라우저에서 바로 넘겨볼 수 있는 3D 팝업북 디지털 인사장입니다. 종이 넘김 물리 효과, 페이지별 입체 장치, 폴더블 스마트폰 달력, 브라우저에서 실시간으로 합성하는 효과음과 오르골 멜로디가 들어 있습니다. 두꺼운 카드지라 덮으면 한 장씩 단단히 쌓입니다.

**2.1 새 기능**: 영어판 크리스마스 책이 설산과 풀밭의 야외 풍경, 낡은 가죽 표지, 맑은 유리 버튼으로 바뀌었고, 휴대폰에서 더 부드럽게 넘어갑니다. 처음 내려받는 양은 3 MB에서 약 1 MB로 줄었습니다. [이 책 펼치기](https://writeze.github.io/digital-greeting-card/?book=christmas-en).

**2.0 새 기능**: 견본 아홉 권, 브라우저에서 파일 하나로 내보내기, 개봉 시각, 암호, 답장 엽서, 그림판과 인쇄. 바뀐 점은 [CHANGELOG.md](CHANGELOG.md).

- **온라인 체험 (데모 영상 시청 + 3D 책 직접 넘기기)**: <https://writeze.github.io/digital-greeting-card/start.html?lang=ko>
- **실시간 맞춤 공방 (페이지별 문구 편집·드래그 스티커·미니멀 모드·링크 바로 공유)**: <https://writeze.github.io/digital-greeting-card/studio.html?lang=ko>
- **휴대폰에서 본 모습**: [소개 영상 (53초, 영어)](https://writeze.github.io/digital-greeting-card/docs/intro-en.mp4) · [iPhone Duo (32초)](https://writeze.github.io/digital-greeting-card/docs/demo-duo.mp4) · [iPhone (39초)](https://writeze.github.io/digital-greeting-card/docs/demo-iphone.mp4)
- **다른 책의 데모 영상**: [템플릿 및 기능 요약 (48초)](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [기념일 전체 시연 (76초)](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

| 실시간 공방 & Clawd 메뉴 | 미니멀 모드 (`?minimal=1`) |
|---|---|
| ![실시간 공방](docs/preview-studio.jpg) | ![미니멀 모드](docs/preview-minimal.jpg) |

## 무엇인가요?

엔진, 테마, 콘텐츠 설정을 깔끔하게 분리한 프론트엔드 디지털 카드 템플릿입니다.

- **3D 코드를 직접 짤 필요 없음**: 종이 휘어짐, 입체 팝업, 조명, 마우스/트랙패드/모바일 터치 제스처, 효과음과 오르골 합성이 모두 `src/`에 구현되어 있습니다.
- **설정 파일 하나로 내용 교체**: 이름, 글, 사진, 캐릭터 일러스트, 달력 날짜, 색상 테마, 마지막 오르골 곡을 `content/*.js`에서 바꿉니다.
- **오프라인 단일 HTML로 저장**: 9~12 MB의 단일 파일로 묶어 외부 폰트나 음원 없이 바로 전달하거나 무료 정적 호스팅에 올릴 수 있습니다.

## 아홉 권의 견본

`anniversary`(기념일), `birthday`(생일), `christmas`(크리스마스), `newyear`(새해), `graduation`(졸업), `thanks`(감사) 중국어판 6권과 `anniversary-en`, `birthday-en`, `christmas-en` 영어판 3권이 있습니다. 공방에서 한국어로 바꿀 수 있습니다. 이야기는 모두 가상이고 인물은 오리지널 일러스트라 개인정보가 없습니다.

## 만들어서 보내기

1. [공방](https://writeze.github.io/digital-greeting-card/studio.html?lang=ko)에서 한 권을 고르고 글, 사진, 스티커를 바꿉니다. 초안은 내 브라우저에 남습니다.
2. 「보내기」에서 여는 방법을 정합니다.
   - **개봉 시각**: 그 전에는 봉투와 카운트다운만 보입니다. 상대 기기의 시계를 따릅니다.
   - **암호**: 책 전체를 암호화합니다(PBKDF2 + AES-GCM). 잊으면 열 수 없고, 짧은 암호는 추측당하기 쉽습니다. 시각만 정하면 암호화되지 않습니다.
   - **답장 쓰기**: 다 읽은 사람이 쓴 몇 마디가 엽서가 되어 저장하고 보낼 수 있습니다.
3. 「파일 하나로 내보내기」를 누르면 사진과 소리가 든 9~12 MB HTML이 만들어집니다. 오프라인에서도 열립니다.

3D를 그릴 수 없는 기기에서는 그림판으로 바뀝니다. `?plain`으로 바로 열 수 있고 소책자로 인쇄할 수도 있습니다.

AI 코딩 어시스턴트와 함께 작업할 때는 먼저 [AGENTS.md](AGENTS.md)를 읽게 하세요. 스타일 참고 키워드, 배색표, 무료 참고 사이트는 [docs/风格与配色参考.md](docs/风格与配色参考.md)에 정리되어 있습니다.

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

필요 환경: Python 3, Node.js 20+, Chrome(명령줄 패키징용). 공방에서 내보내기만 한다면 아무것도 필요 없습니다.

```bash
python3 tools/serve.py . 8791
```

<http://localhost:8791/start.html> 또는 <http://localhost:8791/>을 엽니다(`?book=birthday`, `?theme=spring`, `?slots` 지원).

## 명령줄로 패키징

```bash
npm install
npm run build -- --book=christmas
```

`build/christmas.html`이 생성됩니다. 공방에서 내보낸 JSON은 `--config=my-book.json`으로 넘기고, `--open-at=`, `--pass=`, `--hint=`로 개봉 시각과 암호를 정합니다. 파일을 바로 보내거나 GitHub Pages, Cloudflare Pages, Netlify, Vercel에 올려 공유할 수 있습니다.

## 라이선스

코드와 기본 일러스트는 MIT 라이선스([LICENSE](LICENSE))를 따릅니다. 서드파티 및 소품 출처는 [NOTICE-ASSETS.md](NOTICE-ASSETS.md)를 확인하세요.
