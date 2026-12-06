# 내레이션 만들기: narration/script.json의 문장을 Supertonic 3(한국어, 여성 목소리 F1 = sid 0)로 읽어 public/voice/*.mp3를 만든다.
# 준비: pip install sherpa-onnx  /  모델(약 130MB, 저장소에 올리지 않음):
#   curl -L -O https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 && tar xf sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
# 실행: python3 scripts/narrate.py <모델 폴더> [문장 키 ...]   → 키를 주면 그 문장만 다시 만든다.  src/voice.json(문장별 길이)도 함께 갱신
import json, os, subprocess, sys, wave
import numpy as np, sherpa_onnx
D = sys.argv[1].rstrip('/') + '/'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
m = sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx', text_encoder=D+'text_encoder.int8.onnx',
    vector_estimator=D+'vector_estimator.int8.onnx', vocoder=D+'vocoder.int8.onnx', tts_json=D+'tts.json', unicode_indexer=D+'unicode_indexer.bin', voice_style=D+'voice.bin')
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=m, num_threads=2)))
S = json.load(open(R+'narration/script.json')); v = S['voice']; os.makedirs(R+'public/voice', exist_ok=True)
ONLY = set(sys.argv[2:]); dur = json.load(open(R+'src/voice.json')) if ONLY else {}
for part in ['making', 'trailer']:
    for key, text in S[part]:
        if ONLY and key not in ONLY: continue
        g = sherpa_onnx.GenerationConfig(); g.sid = v['sid']; g.num_steps = 16; g.speed = v['speed']; g.extra['lang'] = v['lang']
        a = tts.generate(text, g); s = np.clip(np.array(a.samples, dtype=np.float32), -1, 1)
        with wave.open('/tmp/_n.wav', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate); w.writeframes((s*32767).astype(np.int16).tobytes())
        trim = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_n.wav', '-af', trim, '-b:a', '128k', R+f'public/voice/{key}.mp3'], check=True)
        dur[key] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', R+f'public/voice/{key}.mp3'], capture_output=True, text=True).stdout), 2)
        print(key, dur[key])
json.dump(dur, open(R+'src/voice.json', 'w'), indent=1)
