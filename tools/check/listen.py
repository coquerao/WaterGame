"""Measures every song: loudness, how much bass, body and sparkle it has, how alive it is, and how hard the computer works.
python3 tools/check/listen.py [folder for the wav files] [song ...]   (needs playwright, numpy and ffmpeg; `npm start` must be running)"""
import base64, re, subprocess, sys, wave
import numpy as np
from playwright.sync_api import sync_playwright

folder, names = (sys.argv[1] if len(sys.argv) > 1 else '/tmp'), sys.argv[2:]
BANDS = [('sub', 30, 90), ('bass', 90, 250), ('body', 250, 900), ('bite', 900, 3500), ('air', 3500, 12000)]

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.set_default_timeout(0)
    page.on('pageerror', lambda error: print('ERROR', str(error)[:900]))
    page.goto('http://localhost:8140/tools/check/listen.html')
    page.wait_for_function("document.title === 'ready'")
    print('song      LUFS  peak  load  ready ms ', '  '.join(name for name, *_ in BANDS), ' width  hits/s')
    for name in names or page.evaluate('songs'):
        result = page.evaluate('([name]) => listen(name)', [name])
        raw = base64.b64decode(result['data'])
        path = f'{folder}/song-{name}.wav'
        with wave.open(path, 'wb') as file:
            file.setnchannels(2); file.setsampwidth(2); file.setframerate(44100); file.writeframes(raw)
        log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
        loud = re.findall(r'I:\s+(-?[\d.]+)', log)[-1]
        sound = np.frombuffer(raw, np.int16).reshape(-1, 2) / 32768
        middle, side = sound.mean(1), (sound[:, 0] - sound[:, 1]) / 2
        power = np.abs(np.fft.rfft(middle)) ** 2
        pitch = np.fft.rfftfreq(len(middle), 1 / 44100)
        parts = np.array([power[(pitch >= low) & (pitch < high)].sum() for _, low, high in BANDS])
        frames = middle[:len(middle) // 441 * 441].reshape(-1, 441)
        energy = np.log10((frames ** 2).mean(1) + 1e-6)
        rise = np.maximum(0, np.diff(energy))
        hits = ((rise[1:-1] > 0.12) & (rise[1:-1] >= rise[:-2]) & (rise[1:-1] > rise[2:])).sum() / (len(middle) / 44100)
        print(f"{name:9}{loud:>6}{result['peak']:6.2f}{result['load']:6.2f}{result['prepared']:9.0f}  ", '  '.join(f'{10 * np.log10(part / parts.sum()):4.0f}' for part in parts), f'{np.sqrt((side ** 2).mean() / (middle ** 2).mean()):6.2f}{hits:7.1f}')
