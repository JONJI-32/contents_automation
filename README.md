# 2HOUR 콘텐츠 제작 자동화

영화와 책을 소개하는 인스타그램 매거진 **2HOUR**의 작업 공간입니다. Codex에 자연어로 요청하면 프로젝트 전용 스킬이 캐러셀 원고 작성, TMDB 이미지 수집, HTML 시안 제작과 Figma 구현을 돕습니다.

실제 매거진 운영에 쓰는 지침과 스킬을 공개한 저장소입니다. 에이전트의 작업 규칙, 브랜드 기준, 스킬을 어떻게 나누고 연결했는지 참고하거나 자신의 콘텐츠에 맞게 바꿔 사용할 수 있습니다.

## 작동 방식

```text
주제·작품 선정 → 원고 → 이미지 수집 → HTML 시안 → Figma 제작 → 캡션 → 게시
    사람        에이전트   에이전트     에이전트     에이전트    에이전트   사람
```

제목 선택, 원고 확정, 시안 승인은 사람이 결정하고 에이전트는 확정된 내용만 다음 단계로 넘깁니다. 이미지 수집과 캡션은 요청할 때만 진행합니다.

## 시작하기

1. 저장소를 내려받아 Codex에서 폴더를 엽니다.
2. [작업별 준비 사항](#작업별-준비-사항)에서 필요한 환경을 확인합니다. 원고 작성에는 별도 설치가 필요 없습니다.
3. 영화 이미지를 수집하려면 `tmdb-api-key.env.example`을 `tmdb-api-key.env`로 복사하고 TMDB API 키를 입력합니다.
4. 아래 요청 예시처럼 자연어로 요청합니다.

### 내 브랜드로 바꾸기

| 바꿀 내용 | 파일 |
| --- | --- |
| 브랜드 소개, 콘텐츠 분류, 문체 | [brand.md](brand.md) |
| 색, 서체, 로고 위치 | [content-design.md](content-design.md) |
| 로고 | `assets/reference/2hour-logo-source.png`와 HTML 템플릿 3개에 내장된 로고 |
| 원고·캡션 양식 | [content-planner/references](.agents/skills/content-planner/references/curation/) |
| 카드 디자인 | [carousel-production/assets](.agents/skills/carousel-production/assets/) |
| 승인 단계와 금지 사항 | [AGENTS.md](AGENTS.md) |

## 요청 예시

이미 원고나 승인된 시안이 있다면 해당 단계부터 요청할 수 있습니다.

| 하고 싶은 작업 | 요청 예시 | 담당 스킬 |
| --- | --- | --- |
| 원고 작성 | “선정한 소설 6권으로 겨울 독서 루틴 캐러셀 내용을 작성해줘.” | [content-planner](.agents/skills/content-planner/SKILL.md) |
| 이미지 수집 | “이 영화 6편의 배경 스틸컷을 TMDB에서 작품별로 3장씩 수집해줘.” | [tmdb-image-collector](.agents/skills/tmdb-image-collector/SKILL.md) |
| 디자인 미리보기 | “확정한 원고로 영화 큐레이션 HTML 시안을 만들어줘.” | [carousel-production](.agents/skills/carousel-production/SKILL.md) |
| Figma 구현 | “방금 확인한 2번 시안으로 지정한 Figma 페이지에 제작해줘.” | [carousel-production](.agents/skills/carousel-production/SKILL.md) |
| 캡션 작성 | “Figma 제작을 마친 이 게시물의 캡션을 작성해줘.” | [content-planner](.agents/skills/content-planner/SKILL.md) |

표지 제목이 미정이면 먼저 후보를 제안합니다. 제목을 선택하면 카드별 원고가 채팅에 표시됩니다. 원고를 확정하면 작업 기록에 자동으로 저장됩니다. 이후 HTML 시안을 확인하고, 원하는 버전을 선택해 Figma 제작을 요청합니다. [캡션 양식](.agents/skills/content-planner/references/curation/caption.md)은 원고와 Figma 제작이 모두 끝난 뒤 별도 요청 시 사용합니다.

## 지원 유형과 미리보기

| 유형 | 전용 원고 양식 | HTML 미리보기 | Figma 제작 |
| --- | --- | --- | --- |
| CURATION 도서 | [도서 양식](.agents/skills/content-planner/references/curation/book.md) | [도서 추천](.agents/skills/carousel-production/assets/curation/book/base.html) | 지원 |
| CURATION 영화 | [영화 양식](.agents/skills/content-planner/references/curation/movie.md) | [영화 추천](.agents/skills/carousel-production/assets/curation/movie/base.html) | 지원 |
| INSIGHT 영화 | 추후 지원 | [영화 인사이트](.agents/skills/carousel-production/assets/insight/movie/base.html) | 지원 |
| INSIGHT 도서 | 추후 지원 | 추후 지원 | 구성안 제안 후 제작 |
| CONTENT | 추후 지원 | 추후 지원 | 구성안 제안 후 제작 |

HTML을 브라우저에서 열면 전체 카드가 한 줄로 보입니다. 마우스 휠로 확대·축소하고 드래그로 이동할 수 있습니다. 카드를 두 번 누르면 크게 보이고, Esc를 누르면 전체 보기로 돌아갑니다.

기본 디자인은 위 HTML 템플릿을 사용합니다. 다른 디자인을 사용하려면 요청에 해당 Figma 페이지나 프레임 링크를 포함하세요. 승인된 시안은 [Figma 제작 기준](.agents/skills/carousel-production/references/figma-production.md)에 따라 편집 가능한 레이어로 구현합니다.

## 제작 예시

[크리스마스 독서 큐레이션](runs/20261207-christmas-reading/)에서 실제 작업 결과를 볼 수 있습니다.

- [HTML 시안](runs/20261207-christmas-reading/christmas-reading-preview.html) — 내려받아 브라우저에서 엽니다. 책 표지는 온라인 서점의 이미지를 불러오며 저장소에는 포함하지 않았습니다.
- [제작 기록](runs/20261207-christmas-reading/production-notes.md)에서 카드 구성과 디자인 결정, 검수 내용을 확인할 수 있습니다.

현재 템플릿과 지침을 정리하기 전에 만든 작업이라 화면 구성, 온점 표기, 파일 이름이 지금 기준과 다릅니다.

## 사진과 이미지 수집

- 사진 없이도 시안을 만들 수 있습니다. 수집했거나 직접 제공한 이미지는 HTML과 Figma에 배치하고, 없는 자리는 비워 둡니다.
- 영화 카드의 OTT 로고는 `assets/reference/ott/`에 `넷플릭스.png`처럼 플랫폼 이름으로 넣어 두면 계속 재사용합니다. 저장소에는 로고 파일을 포함하지 않았습니다.
- TMDB 수집은 별도로 요청할 수 있습니다. 대상, 이미지 유형, 수량, 선정 조건, 저장 경로와 파일명을 확인한 뒤 원본과 수집 로그를 저장합니다.
- AI 이미지는 생성하거나 사용하지 않습니다. 게시 전에는 사진 출처와 사용 권리를 확인하세요.

## 작업별 준비 사항

| 작업 | 필요한 환경 |
| --- | --- |
| 프로젝트 스킬 사용 | Codex에서 이 프로젝트 폴더 열기 |
| HTML 미리보기 | 브라우저와 로컬 Freesentation 폰트 |
| Figma 제작 | Figma MCP 연결, 대상 파일 편집 권한, Figma에서 사용 가능한 Freesentation 폰트 |
| TMDB 수집 | Node.js 20 이상, `tmdb-api-key.env`에 설정한 `TMDB_API_KEY` |

API 키는 로컬 환경 파일에만 보관합니다. 채팅이나 작업 기록에 키 값을 붙여 넣지 마세요.

## 프로젝트 구조

```text
contents_automation/
├── AGENTS.md
├── README.md
├── LICENSE
├── tmdb-api-key.env.example   API 키 입력 양식
├── brand.md
├── content-design.md
├── .agents/skills/
│   ├── content-planner/       원고·캡션 양식
│   ├── tmdb-image-collector/  이미지 수집 스크립트
│   └── carousel-production/   HTML 템플릿·Figma 제작 기준
├── assets/reference/          원본 로고와 OTT 로고
└── runs/                      콘텐츠별 작업 결과와 기록
```

작업별 실행 절차는 각 스킬 폴더의 `SKILL.md`에서 관리합니다. 프로젝트 공통 사항은 [에이전트 작업 규칙](AGENTS.md), [브랜드 기준](brand.md), [디자인 기준](content-design.md), [재사용 자산 안내](assets/reference/README.md)를 참고하세요.

## 결과물 저장과 작업 재개

콘텐츠마다 `runs/YYYYMMDD-영문주제/` 폴더 하나를 사용합니다.

| 파일 | 내용 |
| --- | --- |
| `README.md` | 현재 상태, 확정 원고, 승인 시안, Figma 링크, 남은 일 |
| `preview.html` | HTML 시안. 승인본을 바꿀 때만 `preview-v2.html`을 추가 |
| `images/` | 수집한 원본과 `tmdb-api-log.txt`. 필요할 때만 생성 |

기록은 [공통 양식](runs/_template.md)을 사용합니다. 작업을 이어갈 때는 해당 폴더를 알려주면 됩니다. 이 구조를 정하기 전에 만든 폴더는 기존 형태로 보존합니다. 새 작업 폴더는 `.gitignore`에 추가하기 전까지 GitHub에 올라가지 않습니다.

## 라이선스와 출처

지침, 스킬, 스크립트, HTML 템플릿은 [MIT 라이선스](LICENSE)로 공개합니다. 다음 항목은 MIT 라이선스에 포함되지 않습니다.

- **2HOUR 이름과 로고:** 템플릿에 내장된 로고를 포함해 재사용할 수 없습니다. 자신의 로고로 바꿔 사용하세요.
- **제3자 자료:** 작품명, 인용문, 책 표지, 영화 이미지, OTT 로고의 권리는 각 권리자에게 있습니다.

This product uses the TMDB API but is not endorsed or certified by TMDB.

폴더 구성과 실행 기록 방식은 [contents-harness-codex](https://github.com/Highstand/contents-harness-codex)를 참고했습니다.
