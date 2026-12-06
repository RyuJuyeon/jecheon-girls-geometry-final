# 영상 (Remotion)

기말과제 제출용 영상 2개의 코드와 완성본입니다. 화면·자막·내레이션·배경 음악 모두 Claude가 코드로 만들었습니다.

| 영상 | 길이 | 코드 | 완성본 |
|---|---|---|---|
| 만든 과정 소개 | 2분 56초 | `src/MakingOf.jsx` | `out/making-of.mp4` |
| 트레일러 | 59초 | `src/Trailer.jsx` | `out/trailer.mp4` |

- `src/ui.jsx`: 두 영상이 같이 쓰는 화면 조각(사이트와 같은 초록·분홍 팔레트, 고치기 전/후 비교 장면)
- `public/shots/`: 사이트 화면 캡처. **고치기 전 화면은 예전 커밋을 그대로 빌드해서 찍었습니다.**
  - `v1-first-home.jpg`: 첫 커밋 `599f87f`(AI가 처음 만든 화면)
  - `pregreen-home.jpg`: 초록 테마 전 `46d08eb^1` · `prearchive-lesson.jpg`: `6895725^1` · `preprint-downloads.jpg`: `d289aef^1` · `predb-mistakes.jpg`: `86ad9a3^1`
  - `now-*.jpg`, `feat-*.jpg`: 현재 화면
- `public/clips/`: 실제 사이트를 Playwright로 조작하며 녹화한 화면(종이접기 실험, 자동 채점)
- `public/music.mp3`: 사이트의 창작곡 「공간 왈츠」를 `scripts/music.mjs`로 합성한 배경 음악(저작권 문제 없음)
- `public/fonts/`: Pretendard Variable(OFL)
- `narration/script.json` → `public/voice/*.mp3`: 내레이션. 오픈 모델 Supertonic 3(Supertone, OpenRAIL-M, 한국어 여성 목소리)을 sherpa-onnx로 이 컴퓨터에서 직접 합성(`scripts/narrate.py`). 문장별 길이(`src/voice.json`)에 맞춰 장면 길이가 정해집니다.

## 다시 만들기

```bash
cd video
npm install
node scripts/music.mjs 170 && ffmpeg -y -i public/music.wav -b:a 128k public/music.mp3   # 배경 음악(선택)
npx remotion render src/index.jsx Trailer out/trailer.mp4
npx remotion render src/index.jsx MakingOf out/making-of.mp4
# 소리 크기 맞추기(선택): ffmpeg -i out/making-of.mp4 -c:v copy -af loudnorm=I=-16:TP=-1.5 -c:a aac out/making-of.norm.mp4
# 설치된 Chrome을 쓰려면: --browser-executable=/usr/bin/google-chrome
```

미리 보기: `npx remotion studio src/index.jsx`

## AI에게 한 요청

- "강점으로 보이는 부분을 보여주고 학생들이 시험 점수 예측하는 것도 … 교사에게 자기의 오답 분석 자료를 보낼 수도 있고!"
- "교수님의 영상 설명속에서 채점 요소에 잘 반영되도록 정리해주면 좋을 것 같은데? 그리고 나레이션을 통해 읽어주면 좋을 것 같아 … 여자 목소리로"

- "기말 과제 관련 영상 두개와 교수님이 남기신 기말 과제 설명이야. 이를 참고해서 지금까지 만든 나의 공간을 읽는 기하란 사이트에 대해서 제출해야되는 파일들을 만들어줘."
- 과정 영상의 '내가 AI에게 한 말'은 개발 중 실제로 보낸 요청에서 그대로 옮겼습니다.
