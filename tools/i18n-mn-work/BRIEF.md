# Brief for one translation worker (Mongolian, JeyCampus)
Working dir: /home/user/kor-app-en/tools/i18n-mn-work  (read RULES.md first; it is the rulebook).
Input: s_chunk_XX.txt — lines "id<TAB>English<TAB>Korean reference" (Korean column may be empty; it is only context).
Output: s_tr_XX.tsv — one line per input line: "id<TAB>Mongolian (Cyrillic)". Same ids, nothing missing, nothing extra.
- Translate the English column only. Every Hangul word/phrase that appears in the English column MUST appear unchanged in your output (the checker counts Hangul). Keep quote marks (at least as many " as the source), {n} braces, HTML tags, romanization, numbers.
- Look at existing finished files (e.g. s_tr_03.tsv vs s_chunk_03.txt) for the style used so far; stay consistent.
- Write the file in several parts (e.g. 200–250 lines per Write/append) so nothing gets cut; never generate translations with a script or machine-translation service — translate yourself.
- Check: python3 check.py s_tr_XX.tsv  → must end "missing [] 0 extra 0 bad 0". Fix any flagged line and re-run.
  For half files (07b/11b/16b): mkdir -p /tmp/mnchk && cat s_tr_NNa.tsv s_tr_NNb.tsv > /tmp/mnchk/s_tr_NN.tsv && python3 check.py /tmp/mnchk/s_tr_NN.tsv
- When it passes, copy your output to /mnt/project-files/kor-app-en/mn-work/ (backup). Do not touch git or any other file.
- Report back one line: file name, line count, check result.
