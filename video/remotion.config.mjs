import {Config} from '@remotion/cli/config';
// 이 컴퓨터에 설치된 Chrome을 쓰려면 REMOTION_CHROME 환경 변수에 경로를 넣는다(없으면 Remotion이 받아 온다).
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
Config.setVideoImageFormat('jpeg');
