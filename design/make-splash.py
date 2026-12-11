"""Renders design/splash.html into iPhone splash images (public/splash/) and prints the <link> tags for index.html."""
import os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# (points wide, points high, pixel ratio): iPhone SE up to 17 Pro Max
DEVICES = [(320,568,2),(375,667,2),(414,736,3),(375,812,3),(414,896,2),(414,896,3),(390,844,3),(428,926,3),
           (393,852,3),(430,932,3),(402,874,3),(420,912,3),(440,956,3)]
os.makedirs(f"{ROOT}/public/splash", exist_ok=True)
for w, h, r in DEVICES:
    name = f"splash-{w*r}x{h*r}.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--window-size={w*r},{h*r}", "--virtual-time-budget=6000",
                    f"--screenshot={ROOT}/public/splash/{name}", f"file://{ROOT}/design/splash.html?r={r}"],
                   check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
    print(f'    <link rel="apple-touch-startup-image" href="/splash/{name}" media="(device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {r}) and (orientation: portrait)" />')
