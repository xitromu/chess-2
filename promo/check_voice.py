"""Проверка игры в headless Edge: нет ли ошибок, сколько записей голоса, какие реплики остались на синтезаторе."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import cdp

HTML = Path(r"C:\projects\GAMES\chess 2\index.html")
PHRASES = Path(r"C:\projects\CHESS\voicekit\фразы-игра.txt")

proc, page = cdp.start_edge()
try:
    page.call("Page.enable")
    page.call("Page.navigate", url=HTML.as_uri())
    page.wait_event("Page.loadEventFired", timeout=60)
    print("title:", page.js("document.title"))
    print("записей голоса:", page.js("Object.keys(window.VOICE).length"))
    phrases = [p for p in PHRASES.read_text(encoding="utf-8").splitlines() if p]
    missing = page.js("""(() => { const out = []; for (const t of %s) if (!window.VOICE[hkey(t)]) out.push(t); return out; })()"""
                      % json.dumps(phrases, ensure_ascii=False))
    print("реплик всего:", len(phrases), "без записи:", len(missing))
    for m in missing[:15]:
        print("  нет:", m)
    print("озвучка тестовой реплики:", page.js("""(async () => {
      const t = 'Привет! Я Молотуша. Выбирай урок!';
      const rec = window.VOICE[hkey(t)];
      if (!rec) return 'нет записи';
      const a = new Audio(rec);
      await new Promise((res, rej) => { a.onloadedmetadata = res; a.onerror = rej; });
      return 'запись загружена, длительность ' + a.duration.toFixed(2) + ' с';
    })()"""))
    print("title после:", page.js("document.title"))
finally:
    proc.kill()
