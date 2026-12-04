# 몽골어(mn) 추가 — 이어서 할 일 (2026-12-04 오전, 사용 한도로 보류)

브랜치 `claude/add-mongolian`. main에는 아직 올리지 않았습니다.

## 끝난 것
- 앱 등록: `src/app-config.js`, `src/app.js`(LANG_LIST, 지도 목록), `src/wait.js`, `src/intro.js`(인트로 문구, BRD, BRD_NET, VID, SAMPLE_M, VLS),
  `src/board.js`(게시판), `src/palette.js`(mn = 하늘빛 청색 h 228), `tools/i18n.js`, `tools/tts_gen.py`(mn-MN-YesuiNeural)
- 첫 화면 지도: `img/hero/map-mn.svg`, `mapp-mn.svg` (우즈베키스탄 지도 틀에 울란바토르→서울 경로)
- `src/i18n/mn/titles.txt`(670), `ui.tsv`(355), `note.txt`
- 안내 쪽 138개 번역: `p_tr_00..06.tsv` (검사 통과)
- 문장 번역 (strings, 1,000줄 단위 덩어리 s_chunk_NN): 끝남 = 00 01 02 03 06 09 10 12 15 18 19,
  반쪽(앞 500줄만) = `s_tr_07a`(7000–7499), `s_tr_11a`(11000–11499), `s_tr_16a`(16000–16499)

## 남은 것
1. 문장 번역: 덩어리 04 05 07(뒤 500) 08 11(뒤 500) 13 14 16(뒤 500) 17 20
   - 입력 `s_chunk_NN.txt` (id, 영어, 한국어 참고) → 출력 `s_tr_NN.tsv` ("id<TAB>몽골어"), 규칙은 `RULES.md`
   - 검사: `python3 tools/i18n-mn-work/check.py tools/i18n-mn-work/s_tr_NN.tsv` (반쪽 파일은 이름에 a/b를 붙이고 검사 대신 합친 뒤 검사)
2. `python3 tools/i18n-mn-work/assemble.py` → `src/i18n/mn/strings.tsv`와 `src/i18n/mn/info/*.html` 생성 (빠진 줄이 있으면 멈춤)
3. `build.js`의 VER 올리고 `node build.js` → `node tools/i18n.js stat mn`으로 채움 확인
4. 몽골어 선택 화면(PC·폰, 인트로, 묶음, 도움말) 확인 후 PR → main 병합
5. 음성: 이 환경은 음성 서버에 접속이 안 돼 몽골어 mp3 없음. 접속되는 곳에서 `python3 tools/tts_gen.py --lang mn` 후 다시 빌드
6. 마치면 이 폴더(tools/i18n-mn-work)는 지워도 됩니다.
