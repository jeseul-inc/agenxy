# agenxy 운영 펭귄

홈페이지, 앱, GitHub, 홍보물에는 아래 운영 자산을 사용한다.

- [웹 3D 모델](../../assets/office/export/penguin.glb)
- [홈페이지와 README 공용 정면 이미지](landing-penguin.webp)
- [주간 사무실](../../assets/office/frames/style-light.png) · [야간 사무실](../../assets/office/frames/style-evening.png)
- [2D 아이콘](../../web/src/characters/PenguinIcon.tsx)

## 모델 교체 시

1. [확정 원형](../../assets/office/scripts/penguin_v3.py)에서 [운영 빌더](../../assets/office/scripts/penguin_prod.py)를 통해 GLB와 사무실 장면을 함께 만든다. [빌드 명령](../../assets/office/README.md)을 따른다.
2. 정면 이미지와 2D 아이콘을 같은 모델로 갱신한다. 정면 이미지는 이 폴더에 한 번만 저장한다.
3. 네 언어 README의 주간·야간 이미지 버전을 함께 올리고 두 테마를 확인한다. 테스트용 리그와 과거 브랜치의 렌더링은 배포 자산에서 제외한다.
