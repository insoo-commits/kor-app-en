#!/usr/bin/env python3
"""Make the audio clips listed in audio/list.json with Edge TTS (same method as the Lao app).

  pip install edge-tts          (ffmpeg must be installed)
  node build.js                 # refreshes audio/list.json
  python3 tools/tts_gen.py      # makes only the clips that are missing; safe to stop and run again
  node build.js                 # registers the new clips in audio/index.js

Options:  --lang ko|en|vi|ne|mn|hi|my|lo|zh|uz|bn  only one language      --limit N   stop after N clips      --jobs N   parallel requests (default 4)
Voices: Korean ko-KR-SunHiNeural, English en-US-AvaNeural. Output: 24 kbps mono mp3 (RYU's choice in the Lao app).
Needs network access to speech.platform.bing.com. Behind a proxy, HTTPS_PROXY is used automatically.
"""
import re
import argparse, asyncio, json, os, subprocess, sys, tempfile

if os.path.exists("/root/.ccr/ca-bundle.crt"):   # cloud session proxy: edge-tts verifies TLS with certifi
    import certifi
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
VOICE = {"ko": "ko-KR-SunHiNeural", "en": "en-US-AvaNeural", "km": "ko-KR-InJoonNeural", "vi": "vi-VN-HoaiMyNeural", "ne": "ne-NP-HemkalaNeural", "mn": "mn-MN-YesuiNeural", "hi": "hi-IN-SwaraNeural", "my": "my-MM-NilarNeural", "lo": "lo-LA-KeomanyNeural", "zh": "zh-CN-XiaoxiaoNeural", "bn": "bn-BD-NabanitaNeural", "uz": "uz-UZ-MadinaNeural"}   # km: 남자 lines of TOPIK listening questions
BITRATE = {"ko": "16k", "en": "16k", "km": "16k", "vi": "16k", "ne": "16k", "mn": "16k", "hi": "16k", "my": "16k", "lo": "16k", "zh": "16k", "uz": "16k", "bn": "16k"}   # both 16k (RYU 2026-11-16; 8k sounded bad)
VOWEL = dict(zip("ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", "아애야얘어에여예오와왜외요우워웨위유으의이"))


def lao_spoken(t):
    """Spellings the Edge Lao voice reads correctly (RYU approved them in the Lao app, 2026-11-22..25); shown text is unchanged."""
    t = t.replace("ໂມງ", "ມົງ").replace("ມື້", "ມື່").replace("ໄຜ່", "ໄຜ").replace("ຜ້າໄໝ", " ຜ້າ ໄໝ")
    return re.sub("ໃສ(?![\u0EC8-\u0ECB])", "ໄຊ", t)


def spoken(clip):
    """What the voice actually reads (the clip name still comes from the shown text).
    Grammar headwords such as "-아서, -어서" are read without the dash, and a form that starts
    with a bare consonant ("-ㄴ데") is left out because it cannot be pronounced on its own;
    a lone vowel letter such as "ㅓ" is read as its sound ("어")."""
    t = clip["text"]
    if clip["lang"] == "lo":
        return lao_spoken(t)
    if clip["lang"] != "ko":
        return t
    if t.startswith("-"):
        forms = [f.strip().lstrip("-") for f in t.split(",")]
        forms = [f for f in forms if f and not ("ㄱ" <= f[0] <= "ㅎ")] or forms
        t = ", ".join(forms)
    return "".join(VOWEL.get(ch, ch) for ch in t).replace('"', "")


def rate_of(clip):
    """RYU 2026-12-18 (게임 듣고 고르기 "봄" sounded like "곰"): a one-syllable Korean clip is read 20% slower; RYU chose this from 4 samples."""
    if clip["lang"] in ("ko", "km") and len(re.findall("[가-힣]", clip["text"])) == 1 and not re.search("[A-Za-z]", clip["text"]):
        return "-20%"
    return "+0%"


async def make(clip, sem, proxy, failed):
    import edge_tts
    out = os.path.join(AUDIO, clip["key"] + ".mp3")
    async with sem:
        for attempt in range(3):
            fd, raw = tempfile.mkstemp(suffix=".mp3")
            os.close(fd)
            try:
                await edge_tts.Communicate(spoken(clip), VOICE[clip["lang"]], rate=rate_of(clip), proxy=proxy).save(raw)
                if os.path.getsize(raw) < 200:
                    raise RuntimeError("empty audio")
                tmp = out + ".part"
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-ac", "1", "-ar", "24000", "-b:a", BITRATE[clip["lang"]], "-f", "mp3", tmp], check=True)
                os.replace(tmp, out)
                return
            except Exception as e:  # network hiccup or a text the voice cannot read
                err = e
                await asyncio.sleep(2 * (attempt + 1))
            finally:
                if os.path.exists(raw):
                    os.remove(raw)
        failed.append((clip, str(err)))


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--remake-short", action="store_true", help="make the one-syllable Korean clips again (slower, see rate_of)")
    ap.add_argument("--lang", choices=["ko", "en", "km", "vi", "ne", "mn", "hi", "my", "lo", "zh", "uz", "bn"])
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--all", action="store_true", help="also voice meanings with no letters of their language (kimchi, TOPIK, 1:30): all 7 languages are complete, so these are real meanings, not English fallback")
    a = ap.parse_args()
    clips = json.load(open(os.path.join(AUDIO, "list.json"), encoding="utf8"))
    todo = [c for c in clips if (not a.lang or c["lang"] == a.lang) and not os.path.exists(os.path.join(AUDIO, c["key"] + ".mp3"))]
    todo_all = todo
    # Nepali: skip English fallback text (menus not yet translated), which the Nepali voice would read badly
    todo = [c for c in todo if c["lang"] != "ne" or re.search("[\u0900-\u097F]", c["text"])]
    todo = [c for c in todo if c["lang"] != "my" or re.search("[\u1000-\u109F]", c["text"])]
    todo = [c for c in todo if c["lang"] != "lo" or re.search("[\u0E80-\u0EFF]", c["text"])]
    todo = [c for c in todo if c["lang"] != "zh" or re.search("[\u4e00-\u9fff]", c["text"])]
    todo = [c for c in todo if c["lang"] != "bn" or re.search("[\u0980-\u09FF]", c["text"])]
    todo = [c for c in todo if c["lang"] != "mn" or re.search("[\u0400-\u04FF]", c["text"])]   # Mongolian is Cyrillic: skip English fallback
    todo = [c for c in todo if c["lang"] != "hi" or re.search("[\u0900-\u097F]", c["text"])]   # Hindi is Devanagari: skip English fallback
    # Uzbek is Latin script too: skip text that is the same as an English clip (English fallback)
    en_txt = {c["text"] for c in clips if c["lang"] == "en"}
    todo = [c for c in todo if c["lang"] != "uz" or c["text"] not in en_txt]
    if a.all:
        todo = todo_all
    if a.remake_short:
        todo = [c for c in clips if (not a.lang or c["lang"] == a.lang) and rate_of(c) != "+0%"]
    if a.limit:
        todo = todo[: a.limit]
    print(f"{len(clips)} clips in the list, {len(todo)} to make")
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    sem, failed = asyncio.Semaphore(a.jobs), []
    for i in range(0, len(todo), 200):
        await asyncio.gather(*(make(c, sem, proxy, failed) for c in todo[i : i + 200]))
        print(f"  {min(i + 200, len(todo))} / {len(todo)} done, {len(failed)} failed", flush=True)
    if failed:
        json.dump([{"key": c["key"], "lang": c["lang"], "text": c["text"], "error": e} for c, e in failed], open(os.path.join(AUDIO, "failed.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        print("failed clips are listed in audio/failed.json")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
