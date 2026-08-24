# MyHub — Personal CV Site

프레임워크 없이 **순수 HTML + CSS + Vanilla JS**로 만든 1인용 정적 CV(이력서) 웹앱입니다.
모든 콘텐츠는 [`data.json`](./data.json) 하나로 관리되며, 코드(`index.html` / `style.css` / `script.js`)를 건드리지 않고 이 파일만 수정하면 화면이 자동으로 갱신됩니다.

## 파일 구조

```
.
├── index.html          # 뼈대 마크업 (헤더 / 프로필 패널 / 컨텐츠 패널)
├── style.css           # 전체 스타일 (라이트/다크, 반응형, 인쇄)
├── script.js           # data.json fetch + 렌더러 + 인터랙션(언어, 다크모드, 모바일 내비, 인쇄)
├── data.json           # ★ 실제 이력서 데이터 (관리 대상)
├── assets/
│   └── profile.jpg     # 프로필 사진 겸 파비콘 원본
├── ref/                 # 레이아웃 와이어프레임 (배포 대상 아님, .gitignore 처리)
├── res/                 # 원본 프로필 이미지 (배포 대상 아님, .gitignore 처리)
└── .gitignore
```

배포에는 `index.html`, `style.css`, `script.js`, `data.json`, `assets/` 만 필요합니다. `ref/`, `res/`는 참고용 원본 자료라 `.gitignore`에 이미 등록되어 있습니다.

## 로컬에서 실행하기

`fetch('data.json')`을 쓰기 때문에 `file://`로 이중 클릭해서 열면 CORS 정책에 막혀 데이터가 로드되지 않습니다. 반드시 로컬 웹서버를 통해 열어야 합니다.

```bash
python -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속 후 확인합니다.

체크리스트:
- [ ] 최초 로딩 시 데이터가 렌더링되는가
- [ ] 언어 토글(KO/EN) 클릭 시 재요청 없이 즉시 텍스트가 바뀌는가 (Network 탭에서 `data.json`이 한 번만 호출되는지 확인)
- [ ] 다크모드 토글이 아이콘과 함께 정상 전환되고 새로고침 후에도 유지되는가 (localStorage)
- [ ] 768px 이하에서 햄버거 메뉴 / 우측 정렬 버튼이 정상 동작하는가
- [ ] 인쇄(Ctrl+P) 시 다크모드였더라도 라이트 배경으로 출력되는가
- [ ] 데이터가 비어 있는 섹션(예: `awards: []`)이 자동으로 숨겨지는가

## data.json 구조 및 섹션별 필드 요약

언어가 필요한 텍스트는 모두 `{ "ko": "...", "en": "..." }` 형태의 객체입니다. 날짜, 이메일, URL처럼 언어와 무관한 값은 문자열/숫자로 단일 저장합니다.

### `site`
| 필드 | 설명 |
|---|---|
| `titleSuffix` | 탭 제목 접미사 (기본 `"CV"` → `"황부현 CV"`) |
| `favicon` | 파비콘 경로 |

### `nav`
상단 내비게이션 항목. `id`는 `contentPanel` 내 해당 section의 `id`와 반드시 일치해야 합니다. 배열 순서가 곧 메뉴 노출 순서입니다.
| 필드 | 설명 |
|---|---|
| `id` | 앵커 id (`about`, `education`, `career`, `projects`, `publications`, `awards`, `skills`) |
| `label.ko` / `label.en` | 메뉴 표시 텍스트 |

### `profile` — 프로필 패널
| 필드 | 설명 |
|---|---|
| `photo` | 프로필 사진 경로 |
| `name.ko` / `name.en` | 이름 — 언어 토글과 무관하게 **항상 한글+영문 함께 표시** |
| `namePostfix` | 이름 뒤 접미 표기 (예: 박사/Ph.D.) |
| `badges[]` | 직무·역할 칩(chip) 목록. `{ko, en}` 배열 |
| `details.*` | 생년월일 / 주소 / 병역 — 각 항목은 `{label, value}`. `value`는 문자열 또는 `{ko, en}` |
| `contact.email`, `contact.mobile` | 연락처 — `{label, value}` |
| `affiliation` | 현재 소속 — `{label, value}` |
| `social[]` | 소셜 링크. `{type, label, url}` — `type`은 아이콘 매핑 키(`github`/`linkedin`/`email`), 새 타입 추가 시 `script.js`의 `SOCIAL_ICONS`에 SVG를 추가해야 함 |

`details`/`contact` 하위 항목의 `value`가 비어 있으면 해당 행만 자동으로 숨겨집니다.

### `introduction` — 한 문단 소개
`{ ko, en }` 문자열 하나. 비어 있으면 "소개" 섹션 전체가 숨겨집니다.

### `education[]` — 학력
| 필드 | 설명 |
|---|---|
| `degree` | 학위 (학사/석사/박사 등) `{ko, en}` |
| `school` | 출신 학교명 `{ko, en}` |
| `major` | 출신 학과 `{ko, en}` |
| `year` | 졸업년도 (단일 문자열) |
| `gpa` | 평점 (예: `"4.3 / 4.5"`, 단일 문자열) |

### `career[]` — 경력
| 필드 | 설명 |
|---|---|
| `period.start` | 시작 (예: `"2022.03"`) |
| `period.end` | 종료. **재직 중이면 `null`** → 화면에 "현재"/"Present"로 자동 표시 |
| `org` | 기관명 `{ko, en}` |
| `description` | 내용/주제 `{ko, en}` |

### `projects[]` — 프로젝트
| 필드 | 설명 |
|---|---|
| `category` | 구분 (컨설팅/개발/연구 등) `{ko, en}` |
| `year` | 연도 (단일 문자열, 정렬·필터용으로 별도 보관) |
| `period.start` / `period.end` | 수행 기간. 진행 중이면 `end: null` |
| `performedFor` | 수행 대상(고객/발주처) `{ko, en}` |
| `name` | 프로젝트명 `{ko, en}` |
| `role` | 역할 `{ko, en}` |

### `publications[]` — 논문 및 특허
| 필드 | 설명 |
|---|---|
| `type` | 구분 (논문/특허) `{ko, en}` |
| `title` | 제목 `{ko, en}` |
| `venue` | 게재 학회지/등록번호 등 `{ko, en}` |
| `date` | 연도 (단일 문자열) |

### `awards[]` — 수상
| 필드 | 설명 |
|---|---|
| `date` | 연도 (단일 문자열) |
| `title` | 수상명 `{ko, en}` |
| `org` | 수여 기관 `{ko, en}` |

### `skills` — 스킬
| 필드 | 설명 |
|---|---|
| `technical[]` | `{ name, level }` — `name`은 보통 언어 무관 고유명사(예: `"Java"`)라 단일 문자열도 허용, 필요 시 `{ko, en}`도 가능. `level`은 `{ko, en}` |
| `languages[]` | `{ name, level }` — 구사 언어 목록. `name`/`level` 모두 `{ko, en}` 권장 |

## 데이터 갱신 방법 (관리 가이드)

1. `data.json`만 열어서 값을 수정합니다. 새 항목은 각 배열에 객체를 하나 더 추가하면 됩니다(배열 순서 = 화면 표시 순서, 최신순으로 정렬해서 넣으세요).
2. 어떤 섹션이든 배열을 빈 배열 `[]`로 두거나 `introduction`을 빈 문자열로 두면 해당 섹션과 상단 내비게이션 항목이 **자동으로 숨겨집니다.**
3. 새 섹션 자체(예: "자격증")을 추가하려면 `script.js`의 `SECTION_RENDERERS`에 렌더 함수를 하나 추가해야 합니다 — 이건 코드 변경이 필요한 유일한 케이스입니다. 기존 7개 섹션 안에서 데이터만 바꾸는 경우엔 코드를 전혀 건드릴 필요가 없습니다.
4. 사진을 바꾸려면 `assets/` 아래에 파일을 넣고 `data.json`의 `profile.photo`(및 `site.favicon`) 경로를 갱신하세요.

## 언어 / 다크모드 동작 방식

- `data.json`은 **최초 1회만 fetch**되어 메모리에 캐시됩니다. 언어 토글은 캐시된 데이터를 다시 그리기만 할 뿐 재요청하지 않습니다.
- 마지막으로 선택한 언어(`myhub-lang`)와 테마(`myhub-theme`)는 `localStorage`에 저장되어 재방문 시 그대로 복원됩니다.
- 이름(`profile.name`)은 언어 토글과 무관하게 항상 한글+영문이 함께 노출됩니다. 탭 제목과 헤더 로고 텍스트도 한글 이름 고정입니다.

## 인쇄

우측 상단 인쇄 아이콘 또는 `Ctrl/Cmd + P`로 인쇄할 수 있습니다. 다크모드로 보고 있어도 인쇄 시에는 강제로 라이트 컬러로 출력되며, 헤더/버튼/소셜 아이콘 등 화면 전용 UI는 인쇄물에서 제외됩니다.

## GitHub Pages 배포

1. 이 폴더를 리포지토리 루트(또는 `docs/`)로 푸시합니다.
2. 저장소 **Settings → Pages**에서 브랜치/폴더를 지정해 배포합니다.
3. 모든 리소스 경로가 상대경로(`fetch('data.json')`, `assets/...`)이므로 리포지토리 루트든 `/사용자명.github.io/저장소명/` 하위 경로든 별도 수정 없이 그대로 동작합니다.
