# 옹골에서 펭귄 났다

공개용 시사본은 ongol.mp4다. 2분 동안 40장의 독립된 전면 작화를 편집한다. 한 화면 안의 캐릭터와 빛, 배경을 함께 그렸다. 컷은 평균 3초이며 도약은 발구름부터 착지까지 3초다.

## 현재 버전 수정

- illustrated/cuts.json에서 컷별 연기와 카메라 구도를 바꾼다. 한 시퀀스의 네 컷을 한 장의 네 칸 작화로 생성한다. 캐릭터 기준 그림은 illustrated/model.png다.
- illustrated/edit.json에서 컷 길이, 자막, 효과음 시점과 음량을 바꾼다. 효과음은 시퀀스 시작 기준 초 단위다. boxes를 지정하면 네 칸별로 [좌, 상, 우, 하] 픽셀 좌표를 사용한다.
- 스토리보드는 illustrated/storyboard.jpg에 현재 편집 순서대로 출력된다. 개별 컷만 교체하려면 illustrated/art의 해당 사분면을 수정한 뒤 렌더한다.

저장소 루트에서 실행한다. 배경과 캐릭터가 포함된 작화를 다시 그릴 때만 비즈라우터 사용량이 발생한다. 프로젝트 .env를 읽는 Node 22 이상, Pillow·NumPy가 설치된 Python 3, FFmpeg가 필요하다. 한글 글꼴은 ONGOL_FONT로 지정할 수 있다.

```sh
node prototype/ongol/illustrated/paint.mjs 06-cross --refresh
python3 prototype/ongol/render.py
```

## 앞 단계의 스케치와 동작 연구

아래는 초기 레이아웃 개발 단계의 자료다. 현재 채색본의 컷 타이밍과 미술을 바꿀 때에는 위의 illustrated 파일을 사용한다.


120초 단편의 개발 폴더. 제품용 Blender 모델의 하트형 얼굴 앞판, 큰 눈, 분홍 볼, 다이아몬드 부리와 짧은 발을 평면 선화로 옮겼다. 실제 화면의 작화 원본은 development/cel-paths.json의 23개 포즈 윤곽이며 drawing.py에서 평면 채색한다. penguin-blender-reference.png는 비율 대조에 사용한다.

## 검토 순서

| 보고 싶은 것 | 열어 볼 파일 | 수정할 곳 |
|---|---|---|
| 주인공이 누구이며 왜 돌아오는지 | scenes.json의 장면과 문장 | 장면 순서, seconds, line |
| 실루엣과 날개 연기 | development/character-sheet.png | development/cel-paths.json의 포즈별 외곽·얼굴·부리 좌표 |
| 시선, 화면 방향, 샷 크기 | development/storyboard.jpg | development/shots.json |
| 장면 순서와 편집 호흡 | development/animatic.mp4 | shots.json의 컷 시작 시각, scenes.json의 장면 길이 |
| 3초 도약과 착지, 밧줄의 동선 | development/previz.mp4 | scenes.json의 jumps, ledges, rope 및 layout_render.py의 actors |
| 장면별 빛과 채색 | development/color-script.jpg | development/look.json의 캐릭터 팔레트, scenes.json의 배경 프롬프트와 plates |
| 배경과 채색 작화를 합성한 시사본 | development/layout-study.mp4 | 위 입력을 수정한 뒤 재출력 |

shots.json의 각 항목은 순서대로 장면 내 컷 시작 초, 보드에 그릴 대표 시점(초), 카메라 영역 [왼쪽, 위, 오른쪽, 아래], 연출 메모다. 좌표는 1280×720 기준이다. 첫 컷은 0초부터 시작한다. 도약을 추가할 때에는 다음 발판 좌표도 추가한다. 새 종류의 행동을 추가할 때에는 layout_render.py의 actors와 development.py의 layout에 해당 동작과 러프 배경을 그린다.

## 재생성

저장소 루트에서 Python 3, Pillow, NumPy, FFmpeg(libx264)로 실행한다. macOS 기본 한글 글꼴을 사용한다. 다른 환경은 ONGOL_FONT 환경변수에 한글 글꼴 경로를 지정한다.

```sh
python3 prototype/ongol/development.py
python3 prototype/ongol/layout_render.py
```

첫 명령은 시트, 14컷 보드와 타이밍을 붙인 스토리 릴, 실제로 움직이는 저해상도 프리비즈, 컬러 스크립트를 만든다. 두 번째 명령은 24fps 채색본을 조립한다. 기존 배경을 사용하면 두 명령 모두 오프라인으로 동작한다. 선화와 타이밍은 이 단계에서 여러 번 바꿀 수 있다.

배경 한 장을 다시 생성하려면 Node 22 이상과 루트 .env의 BIZROUTER_API_KEY를 사용한다. 예를 들어 아래 명령은 등반 장면을 교체한다. 발판 실루엣이 바뀌면 ledges도 맞춘다.

```sh
node prototype/ongol/backgrounds.mjs crossing --refresh
```

## 제작 방식의 근거

Disney Animation의 비주얼 개발 자료에서 캐릭터와 세계의 색·형태를 탐색하는 단계를, 스토리 자료에서 대본을 작은 썸네일로 옮긴 뒤 구도를 정리하는 방식을 참고했다. 옹골에서는 캐릭터 시트와 스토리보드를 별도로 출력해 둘 중 하나를 바꿔 볼 수 있다. [Visual Development](https://www.disneyanimation.com/process/visual-development/) · [Story](https://www.disneyanimation.com/process/story/)

Toon Boom은 보드 패널마다 재생 시간을 정하고 임시 효과음과 함께 편집 리듬을 확인하는 과정을 소개한다. Disney의 레이아웃 단계에서는 편집된 보드를 받아 카메라와 거친 연기를 시험한다. 옹골은 이를 정지 패널 애니매틱과 8fps 움직임 프리비즈로 나눴다. 두 영상은 같은 장면 시간표와 가이드 사운드를 사용한다. [Toon Boom 애니매틱 제작](https://docs.toonboom.com/help/storyboard-pro-22/storyboard/getting-started/animatic.html) · [Disney Layout](https://www.disneyanimation.com/process/layout/)

제품 모델이 바뀌면 Blender로 poses.py를 실행해 기준 포즈를 출력하고, OpenCV·NumPy·Pillow 환경에서 trace_poses.py로 윤곽 초안을 갱신한다. 수동으로 수정한 좌표가 있으면 재추출 전에 보관한다. development/proportion-check.png는 기본 자세와 도약 자세를 같은 키로 맞춰 본 비교본이다.
