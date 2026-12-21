# KAWAII DAYS iPhone 위젯 설치

## 준비물
- iPhone
- App Store의 Scriptable 앱
- 인터넷 연결

## 설치
1. GitHub에서 [KAWAII_DAYS.js](https://github.com/uijin1124-cloud/KAWAII_DAYS/blob/main/scriptable/KAWAII_DAYS.js)를 엽니다.
2. 파일 내용을 전체 복사합니다.
3. Scriptable 앱을 열고 오른쪽 위 + 버튼으로 새 스크립트를 만듭니다.
4. 스크립트 이름을 `KAWAII DAYS`로 지정하고 복사한 코드를 붙여넣습니다.
5. 실행 버튼을 눌러 미리보기가 표시되는지 확인합니다.
6. 아이폰 홈 화면 빈 곳을 길게 누르고 + 버튼을 누릅니다.
7. Scriptable을 검색한 뒤 원하는 크기의 위젯을 추가합니다.
8. 추가한 위젯을 길게 눌러 '위젯 편집'에서 Script를 `KAWAII DAYS`로 지정합니다.

## 그룹 선택
- 위젯 설정의 **Parameter**를 비워 두면 다섯 그룹 전체가 표시됩니다.
- 특정 그룹만 표시하려면 그룹명을 쉼표로 구분해 입력합니다.
- 예: `FRUITS ZIPPER,CANDY TUNE`
- 사용 가능한 그룹명: FRUITS ZIPPER, CANDY TUNE, SWEET STEADY, CUTIE STREET, MORE STAR

## 위젯 안내
- 소형: 다음 일정 1개
- 중형: 다가오는 일정 최대 4개
- 대형: 다가오는 일정 최대 7개
- 일정 제목/행을 누르면 해당 그룹의 공식 일정 페이지로 이동합니다.
- `티켓 예매 ↗`를 누르면 수집된 예매처 페이지로 바로 이동합니다. 예매 링크가 아직 확인되지 않은 일정에는 티켓 링크가 표시되지 않습니다.
- 일정 데이터는 기존 GitHub Actions 수집기가 갱신하는 `data/events.json`을 읽습니다.
- 위젯은 오늘 이후의 공식 일정만 표시하며, 공지일·유튜브 영상은 일정 목록에서 제외합니다.
- iOS가 위젯 갱신 시점을 관리하므로 30분마다 정확히 갱신된다고 보장되지는 않습니다.

## 참고
이 위젯은 공개 GitHub 저장소의 일정 JSON을 읽습니다. 웹사이트 파일이나 기존 자동 수집 기능은 변경하거나 삭제하지 않습니다.
