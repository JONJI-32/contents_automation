---
name: carousel-production
description: 캐러셀 HTML 디자인 시안 제작 또는 Figma 디자인 구현을 요청할 때 사용한다.
---

# 2HOUR 캐러셀 제작

대화와 `runs/<실행ID>/README.md`에서 확정 원고, 콘텐츠 유형, 승인된 시안을 확인하고 요청한 단계부터 진행한다. [브랜드](../../../brand.md)와 [디자인 기준](../../../content-design.md)을 읽는다.

## 템플릿 선택

| 유형 | HTML 원본 | 함께 읽을 기준 |
| --- | --- | --- |
| CURATION 도서 | [base.html](assets/curation/book/base.html) | [도서·영화 카드 구성](references/curation-design.md) |
| CURATION 영화 | [base.html](assets/curation/movie/base.html) | [도서·영화 카드 구성](references/curation-design.md) |
| INSIGHT 영화 | [base.html](assets/insight/movie/base.html) | 없음 |

- 템플릿의 배치를 유지한다. 기존 본문에 담기 어려운 구성이면 맞지 않는 부분과 새 배치안을 먼저 제안한다.
- 사용자가 이번 작업에 쓸 Figma 페이지나 노드를 지정하면 그 배치를 우선한다.
- 표에 없는 유형은 템플릿이 없다는 전제로 진행한다. 디자인 기준의 공통 규격으로 카드 구성안을 먼저 제안하고 사용자가 정한 뒤 제작한다. 다른 유형의 템플릿에 억지로 맞추지 않는다.

## HTML 시안

선택한 원본을 `runs/<실행ID>/preview.html`로 복사하고 복사본의 `content`만 교체한다. 영화 추천은 줄거리와 감상 포인트가 있으면 `description`과 `point`를 사용하고 인용문 형식에만 `quote`를 사용한다.

원고와 순서를 유지하고 의미 단위로 줄을 나눈다. 강조할 원문은 `**문구**`로 표시한다.

이미지는 HTML 기준 상대 경로로 연결한다. 이미지가 없는 자리는 비워 둔다.

복사본에 템플릿의 예시가 남지 않았는지 확인한다.

- 문구: 제목, 작품 정보, 본문, 인용문, 강조, 태그
- 이미지: 배경, 포스터, 앞표지, 책등, 타이틀 로고, OTT
- 작품별 값: 도서의 `color`와 `layout`, 영화의 `logoBox`, `metaY`, `quoteY`, `ottY`. 새 작품의 이미지 비율과 제목 길이에 맞춘다.

한 화면에 전체 카드를 가로로 배치하고 확대·축소, 이동, 전체 보기 기능을 유지한다. 브라우저에서 폰트 로딩 후 전체 배열과 실제 크기의 줄바꿈·겹침·잘림·로고를 확인하고 HTML 링크를 전달한다.

## Figma 구현

사용자가 HTML 시안을 확정하고 Figma 제작을 요청하면 [Figma 제작 기준](references/figma-production.md)을 읽고 해당 버전을 구현한다.

## 기록

시안이 승인되거나 Figma 제작이 끝나면 `AGENTS.md`의 작업 기록 규칙에 따라 `README.md`의 상태, 승인 시안, Figma 링크, 이미지 출처, 남은 일을 갱신한다.
