# K-PBL 시뮬레이터 Vercel 배포 방법

정보광장의 생성형 AI 도우미는 미리 준비한 답변(t검정, 자유도, R 함수)으로 동작하므로 API 키나 결제 없이 바로 쓸 수 있습니다.
`api/chat.js`는 나중에 실제 AI를 연결할 때를 위한 예비 파일이며, 지금은 쓰이지 않습니다. 아래 2단계의 환경 변수 등록은 건너뛰어도 됩니다.

## 폴더 구성

- `index.html`: 시뮬레이터 화면
- `api/chat.js`: 브라우저 대신 AI에 질문을 전달하는 서버 함수 (`ANTHROPIC_API_KEY`가 있으면 Claude, 없으면 `OPENAI_API_KEY`로 OpenAI 사용)
- `package.json`: Vercel이 Node.js 버전을 알아보는 파일

## 1. GitHub에 올리기

1. github.com에 로그인하고 오른쪽 위 `+` › `New repository`를 누릅니다.
2. 저장소 이름(예: `kpbl-simulator`)을 적고 `Create repository`를 누릅니다.
3. `uploading an existing file`을 누르고, 이 폴더 안의 파일과 `api` 폴더를 통째로 끌어다 놓습니다.
4. `Commit changes`를 누릅니다. 저장소에 `index.html`, `package.json`, `api/chat.js`가 보이면 됩니다.

## 2. Vercel에서 배포하기

1. vercel.com에 GitHub 계정으로 로그인합니다.
2. `Add New...` › `Project`를 누르고, 방금 만든 저장소의 `Import`를 누릅니다.
3. `Environment Variables`를 펼쳐 아래 값을 추가합니다.
   - Key: `ANTHROPIC_API_KEY` / Value: `sk-ant-`로 시작하는 Anthropic API 키 (console.anthropic.com › API Keys에서 발급)
   - (선택) Key: `ANTHROPIC_MODEL` / Value: 사용할 모델 이름. 넣지 않으면 `claude-sonnet-5-5`
4. `Deploy`를 누릅니다. 1분쯤 뒤 `https://...vercel.app` 주소가 생깁니다.

## 3. 확인하기

1. 배포된 주소로 접속해 로그인(ID `lapa`, PW `lapa1234`)합니다.
2. 정보광장 › 오른쪽 아래 AI 도우미 버튼을 누르고 질문을 보냅니다.
3. 키 입력 화면 없이 바로 답이 오면 성공입니다.

## 오류가 날 때

- `서버 설정 오류`: 환경 변수 `ANTHROPIC_API_KEY`가 없습니다. Vercel › 프로젝트 › Settings › Environment Variables에서 추가한 뒤 `Deployments` › 최신 배포의 `Redeploy`를 누릅니다. 환경 변수는 다시 배포해야 적용됩니다.
- `사용 한도 초과`: Anthropic 콘솔의 크레딧이나 결제 수단을 확인합니다(console.anthropic.com › Billing).
- `서버 연결 기능이 없는 사이트`: `api` 폴더가 저장소에 올라가지 않았습니다.

## 비용 관리

배포 주소를 아는 사람은 누구나 질문할 수 있고, 질문할 때마다 등록한 키의 크레딧이 줄어듭니다.
Anthropic 콘솔의 Limits 메뉴에서 월 사용 한도를 정해 두는 것을 권장합니다.

## 화면을 수정했을 때

새 `index.html`로 GitHub 저장소의 파일을 바꾸면 Vercel이 자동으로 다시 배포합니다.
