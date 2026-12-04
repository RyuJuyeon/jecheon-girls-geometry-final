# 읽기 편의성 개선 체크리스트

## 글꼴 변경
- [x] Pretendard Variable 1.3.9를 로컬 제공하고 OFL 라이선스 포함. 외부 글꼴 서비스로 요청하지 않음.
- [x] 본문 17px, 문제 지문 18px, 줄 간격 1.75. 작은 화면은 16px/17px로 조정.
- [x] 제목은 같은 글꼴의 굵기·크기로 구분. KaTeX와 PDF의 글꼴·렌더링 유지.
- 교육적 목적: 한글·영문·숫자의 일관성과 긴 지문의 읽기 편의 개선.
- 기준 버전: origin/main 46d08eb. 기존 계정 개발 브랜치는 변경하지 않음.
- 공식 출처: https://github.com/orioncactus/pretendard/tree/v1.3.9
- 수정 전 화면: screenshots/before-*.png (1440 / 768 / 390px).

## 색상 변경
- [x] 배경 #F5F7F3, 카드 #FFFFFF, 본문 #26382F, 버튼 #3F745D, 헤더 #365D4E, 로즈 강조 #A14D66 적용.
- [x] 정오답 상태 및 실험실 SVG/Canvas 도형 색상은 변경하지 않음.
- 교육적 목적: 밝은 카드와 차분한 배경으로 학습 영역 구분, 고대비 텍스트와 명확한 키보드 초점 제공.

## 학습 편의성 개선
- [x] 글자 크기 기본/크게(115%)/더 크게(130%) 설정. 기기에 설정만 저장하며 저장 불가 시에도 현재 화면에서 동작.
- [x] 문제별 집중 모드: 선택한 문제·손풀이·힌트·정답·해설만 표시. 종료 버튼과 Esc, 원래 버튼으로 키보드 초점 복귀 지원.
- [x] 지문·수식·해설 여백 확대, 버튼 최소 높이 44px, 카드·컨트롤 모서리 통일.
- 교육적 목적: 시각적 주의 분산 완화, 학생이 자신의 읽기 속도와 시력에 맞게 조절, 터치 오조작 감소.
- [x] 1440/768/390/320px에서 130% 확대 가로 넘침 없음, 설정 재접속 유지, 집중 모드 종료와 30문항 복원 검증.
- [x] 수정 전후 비교 12장과 집중 모드 1장 저장: screenshots/before-*.png / after-*.png.
- [x] 대표 본문·버튼·헤더·강조 색상 대비 5.17:1 이상. 본문/배경 11.53:1 (screenshots/reading-verification.json).
- [x] 모바일 메뉴 글자가 헤더의 흰색을 상속하던 문제를 시각 검수에서 수정.
- [x] npm run build / npm run pdf 실행 완료. PDF 10종 생성; PDF 소스와 렌더링 구조 변경 없음.
- [x] npm test 전체 회귀 검증 통과: 190문항, 30개 복습 문항, 16개 실험, 손풀이·오답노트·내부 링크, PDF 10종 60쪽.
- [x] npm run test:reading 통과. GitHub CI와 Pages에도 같은 검증 단계를 추가.
- 배포 추적: PR #28과 GitHub Actions의 Validate and deploy classroom 실행 결과에서 확인. 실패한 빌드는 Pages 배포 단계로 진행하지 않음.

## 변경 파일 및 후속 작업
- scripts/reading.mjs, scripts/build.mjs: 웹 전용 스타일·설정 삽입 및 로컬 글꼴 복사.
- public/reading.css, public/reading.js: 글꼴·색상·읽기 조절·집중 모드.
- public/licenses/Pretendard-OFL.txt, package.json, package-lock.json: 글꼴 출처·의존성.
- scripts/capture-ui.mjs, scripts/verify-reading.mjs, .github/workflows/*: 비교 화면과 읽기 기능 회귀 검증.
- 기존 학생 계정 개발은 별도 feature/student-accounts 브랜치에 보존. 이번 배포에 포함하지 않음.
- 후속: 실제 학생 패드에서 펜 사용성과 선호 글자 크기 피드백을 받아 조정.

## 검증 기록 (2026-12-04)
- 글꼴: bd8180c / 색상: 591b0d2 / 학습 편의성: d8dd0e8. 기존 이력을 삭제하거나 재작성하지 않음.
- 기존 검증기의 일부 출력 문구·JSON 개수는 7종/40쪽으로 고정되어 있으나, 실제 생성 및 전체 렌더링 검증은 10종/60쪽을 대상으로 실행됨.
