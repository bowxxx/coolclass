#!/usr/bin/env python3
"""Build the CoolClass demo video (<=3 min) from real app screenshots.

Narration is AI text-to-speech (ffmpeg flite, voice slt) — disclosed in the
video itself, the README and the Devpost description, per GenHacks rules.
Usage: python3 tools/make-video.py   (run from repo root)
"""
import subprocess, textwrap, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = "/tmp/coolclass-video"; os.makedirs(TMP, exist_ok=True)
W, H = 1280, 720
BG, INK, MUTED, ACCENT, TEAL = (255, 247, 237), (28, 25, 23), (87, 83, 78), (234, 88, 12), (13, 148, 136)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

SCENES = [
    ("Is your classroom too hot to learn in?",
     "Millions of students study in hot, crowded, poorly ventilated rooms. "
     "Heat and stale air destroy concentration, and most classrooms have no sensors. "
     "Cool Class fixes that with the phone already in your pocket.",
     None),
    ("Four observations in. A real risk score out.",
     "Enter temperature, humidity, people, room size, windows and fans. "
     "This hot classroom preset scores seventy out of one hundred: high risk. "
     "It feels like forty seven degrees, with an estimated one thousand seven hundred seventy five parts per million of carbon dioxide.",
     "assets/screenshot-home.png"),
    ("Not just a number: a plan students can act on",
     "Cool Class explains the score by factor, then generates a tick-off action plan: "
     "shade the windows, aim fans at students, open a cross draft, drink about seven hundred ninety milliliters of water per hour, "
     "and study in fifteen minute focus blocks with real breaks. The built-in timer keeps that rhythm.",
     "assets/screenshot-home.png"),
    ("A class log turns complaints into evidence",
     "Save a reading each lesson. The chart and table show whether opening windows actually worked, "
     "export to CSV, or print a report for your teacher. Data never leaves the browser.",
     "assets/screenshot-log.png"),
    ("Real science, zero cost, English and Indonesian",
     "The heat index uses the NOAA Rothfusz regression. Carbon dioxide is a steady state ventilation estimate. "
     "Eight automated tests cover the math. Cool Class is free, offline, open source, and works in English and Bahasa Indonesia. "
     "Narration in this video is AI text to speech, and every screenshot is the real running app.",
     None),
]

def font(path, size): return ImageFont.truetype(path, size)

def slide(i, title, body, img):
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 10], fill=ACCENT)
    d.text((60, 36), "CoolClass", font=font(BOLD, 34), fill=ACCENT)
    d.text((W - 60, 44), "GenHacks 2026", font=font(REG, 22), fill=MUTED, anchor="ra")
    y = 110
    for line in textwrap.wrap(title, 42):
        d.text((60, y), line, font=font(BOLD, 46), fill=INK); y += 56
    if img:
        shot = Image.open(os.path.join(ROOT, img)).convert("RGB")
        # crop the informative middle band, then fit under the title
        shot = shot.crop((int(shot.width*0.05), int(shot.height * 0.18), int(shot.width*0.95), int(shot.height * 0.72)))
        shot.thumbnail((W - 120, H - y - 130))
        im.paste(shot, ((W - shot.width) // 2, y + 14))
    else:
        y += 26
        for line in textwrap.wrap(body, 62):
            d.text((60, y), line, font=font(REG, 30), fill=MUTED); y += 42
    # subtitle strip with the spoken text (accessibility + muted autoplay)
    d.rectangle([0, H - 92, W, H], fill=(28, 25, 23))
    lines = textwrap.wrap(body, 96)[:2]
    for j, line in enumerate(lines):
        d.text((W // 2, H - 78 + j * 34), line, font=font(REG, 23), fill=(255, 255, 255), anchor="ma")
    path = f"{TMP}/slide{i}.png"; im.save(path); return path

def run(cmd): subprocess.run(cmd, check=True, capture_output=True, text=True)

segments = []
for i, (title, body, img) in enumerate(SCENES):
    png = slide(i, title, body, img)
    txt = f"{TMP}/scene{i}.txt"; open(txt, "w").write(body)
    wav = f"{TMP}/scene{i}.wav"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "lavfi",
         "-i", f"flite=textfile={txt}:voice=slt", "-ar", "44100", wav, "-y"])
    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    seg = f"{TMP}/seg{i}.mp4"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-loop", "1", "-i", png, "-i", wav,
         "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", "30",
         "-c:a", "aac", "-b:a", "128k", "-t", str(dur + 0.6), "-shortest", seg, "-y"])
    segments.append(seg)
    print(f"scene {i}: {dur:.1f}s")

listing = f"{TMP}/list.txt"
open(listing, "w").write("".join(f"file '{s}'\n" for s in segments))
out = os.path.join(ROOT, "assets/coolclass-demo.mp4")
run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0",
     "-i", listing, "-c", "copy", out, "-y"])
total = float(subprocess.check_output(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]))
print(f"wrote {out} duration={total:.1f}s size={os.path.getsize(out)}")
assert total <= 180, "video exceeds 3 minutes"
