# 스토어 스크린샷 다시 만들기

게임 화면을 자동으로 10턴 진행해 찍고(play.js), 위에 문구를 얹어 1920×1080 스크린샷과 1024×500 그래픽 이미지를 만듭니다(compose.js).

작업 폴더(저장소 밖)에서:

```sh
cp <repo>/scripts/store-shots/* . && cp <repo>/store/google-play/icon-512.png .
npm init -y && npm i d3@7.8.5 topojson-client@3.1.0 playwright
python3 hook.py            # www/iron-frontier.html (디버그 훅 포함) 생성
python3 -m http.server 8765 -d www &
node play.js en && node play.js ko   # raw-en/, raw-ko/ 에 원본 화면
python3 -c "from PIL import Image
for l in ['en','ko']: Image.open(f'raw-{l}/globe.png').crop((260,200,1080,1020)).save(f'globe-{l}.png')"
node compose.js            # out/ 에 결과
```

문구는 compose.js 맨 위 `C` 표에서 바꿉니다. 화면 크기는 1280×720 CSS 픽셀, 배율 1.5 (영어 상단 막대가 한 줄에 들어가는 크기).
