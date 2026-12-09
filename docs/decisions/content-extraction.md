# 웹 페이지 본문 추출

## Decisions

- 본문 추출은 defuddle 라이브러리로 합니다. 사용자가 정한 필수 조건입니다.
- 페이지는 서버에서 가져오고, `defuddle/node`와 DOM 구현체 `linkedom`을 함께 써서 추출합니다.
- 오류는 두 가지로만 나눕니다.
  - "페이지를 가져오지 못했어요": 접속 실패, 성공이 아닌 응답, http/https가 아닌 주소
  - "본문을 찾지 못했어요": 가져왔지만 추출 결과가 빈 경우

## Why

브라우저는 CORS 때문에 다른 사이트의 HTML을 직접 가져올 수 없습니다. 그래서 가져오기와 추출을 서버에서 합니다.

defuddle은 비정상 HTML(403 페이지 등)에서도 예외를 던지지 않고 빈 결과를 돌려줍니다. 그래서 응답 상태와 추출 결과를 따로 보고 오류를 나눕니다.

## Boundaries

- 로그인이 필요한 페이지와 JS로 그리는 페이지(SNS 피드 등)는 서버 fetch로 본문을 받을 수 없습니다. 지원하지 않고 "본문을 찾지 못했어요"로 안내합니다.
- defuddle 호스팅 API(defuddle.md)는 쓰지 않습니다. 라이브러리를 직접 쓰는 것이 조건입니다.
- 내부망 주소 차단(SSRF 방어), 요청 횟수 제한, 캐시는 두지 않습니다. AGENTS.md의 검증·리뷰 예산에 따른 것입니다.

## Reconsider when

- defuddle의 메이저 버전이 오르거나 `defuddle/node`의 입력 요구 사항이 바뀔 때
- 학습 템플릿이 아닌 실제 서비스로 운영하게 될 때(SSRF 방어를 다시 봅니다)

## Evidence worth preserving

- Next 16.4.5 + bun 환경에서 defuddle 0.19.13과 linkedom 0.18.15로 서버 API를 빌드·실행했을 때, 제목·저자·Markdown이 정상으로 나왔습니다.
  - defuddle 문서는 `defuddle/node`에 package.json의 `"type": "module"`이 필요하다고 하지만, Next 서버 번들 안에서는 그 설정 없이 동작했습니다.
- 403 페이지에서는 defuddle 안에서 linkedom 오류 로그가 찍히지만 예외는 나지 않습니다.
- JS로 그리는 페이지는 응답이 200이어도 본문이 0단어입니다.
- 자동 접근을 막는 사이트가 있습니다. 실험에서 news.hada.io가 403을 돌려줬습니다.
