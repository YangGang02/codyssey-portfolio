#### 나를 소개하는 웹페이지 처음부터 만들기

자기소개, 사용 기술, GitHub 프로젝트, 문의 폼을 담은 반응형 웹사이트입니다. Projects 섹션은 GitHub REST API에서 공개 저장소 목록을 불러옵니다.

## 실행

1. VS Code에서 이 폴더를 엽니다.
2. `index.html`을 우클릭하고 **Open with Live Server**를 선택합니다.
3. Chrome에서 사이트를 확인합니다. 자기소개 문구는 `index.html`에서 수정할 수 있고, 프로필은 `images/profile.png`를 교체할 수 있습니다. 프로필 이미지를 바꾸면 HTML의 대체 텍스트도 수정합니다.

## 사용 기술과 파일

- `index.html`은 시맨틱 HTML과 각 섹션의 구조를 정의합니다.
- `css/style.css`는 내비게이션에 Flexbox, 프로젝트 카드에 Grid를 사용합니다. 모바일을 기본으로 768px와 1024px에서 레이아웃을 조정합니다.
- `js/main.js`는 바닐라 JavaScript로 DOM, 이벤트, 입력 검증, 테마와 GitHub API 상태를 처리합니다.
- `images/profile.png`에는 이니셜 프로필 이미지가 있습니다.

## 기능 동작

| 사용자 동작 | 상태와 화면 업데이트 |
| --- | --- |
| 다크 모드 버튼 클릭 | 테마를 `localStorage`에 저장하고 `data-theme`을 바꿉니다. |
| 저장소 요청 또는 재시도 | 로딩, 카드 목록, 빈 상태, 오류 중 하나를 표시합니다. HTTP 403에는 요청 제한 안내를 표시합니다. |
| 문의 폼 입력 및 제출 | 필수값과 이메일 형식을 확인합니다. Formspree가 연결되면 전송 결과를 표시하며, 전송 실패 시 입력 내용을 유지합니다. |

스크롤이 **60px**에 도달하면 내비게이션 배경을 변경하고, **300px**에 도달하면 맨 위로 버튼을 표시합니다. 섹션이 화면에 **20%** 이상 들어오면 스크롤 애니메이션이 실행됩니다.

## 보너스 기능

- Projects에서 언어 버튼을 선택하면 해당 언어의 저장소만 표시합니다. **전체**로 돌아가면 다시 모든 저장소를 볼 수 있습니다.
- 첫 화면에서 이름이 한 글자씩 나타납니다. 모션 감소 설정이 켜져 있으면 이름을 바로 표시합니다.
- 사이트에 저장된 테마 선택이 없으면 시스템의 라이트·다크 모드를 적용합니다. 토글로 선택한 테마는 새로고침 후에도 유지됩니다.
- 문의 폼은 별도 라이브러리 없이 `fetch`로 Formspree에 전송합니다.

### Formspree 연결

문의 폼은 Formspree의 `https://formspree.io/f/mjyraqpd` 주소를 사용합니다. 폼 주소는 `index.html`의 `contact-form`에 있는 `data-form-endpoint`에서 확인할 수 있습니다.

이메일 수신을 확인하려면 [Formspree 폼 설정](https://formspree.io/forms/mjyraqpd/integration)에서 수신 이메일을 확인하고, Live Server 또는 배포된 사이트에서 테스트 문의를 보내 Formspree의 제출 목록과 받은편지함을 확인합니다.

## GitHub Pages 배포

배포 사이트는 [YangGang02 포트폴리오](https://yanggang02.github.io/codyssey-portfolio/)에서 볼 수 있습니다.

저장소 루트에 `index.html`이 오도록 이 폴더의 내용을 올린 뒤, GitHub에서 **Settings → Pages → Deploy from a branch → main → /(root) → Save**를 선택합니다. 배포 URL은 같은 화면에서 확인할 수 있습니다.

## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| [데스크톱 화면](screenshots/desktop.png) | [모바일 화면](screenshots/mobile.png) | [다크 모드 화면](screenshots/dark-mode.png) |
