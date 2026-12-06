"""Pictures for the cartoon: the same files the game is built from (mockups/), full size, cropped to the drawing.
Writes art/<name>.png, art/bg.jpg and art/manifest.js (sizes).

Run:  C:\\TST\\python.exe prep_art.py
"""
import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(HERE, "..", "mockups")
OUT = os.path.join(HERE, "art")
FOLDERS = ["sprites", "food", "foes", "decor"]
SKIP = {"surgeon", "index"}


def main():
    os.makedirs(OUT, exist_ok=True)
    sizes = {}
    for folder in FOLDERS:
        for name in sorted(os.listdir(os.path.join(M, folder))):
            key, ext = os.path.splitext(name)
            if ext != ".png" or key in SKIP or key == "bg-reef":
                continue
            im = Image.open(os.path.join(M, folder, name)).convert("RGBA")
            box = im.getbbox()
            if box:
                im = im.crop(box)
            im.save(os.path.join(OUT, key + ".png"))
            sizes[key] = [im.width, im.height]
    bg = Image.open(os.path.join(M, "decor", "bg-reef.png")).convert("RGB")
    bg.save(os.path.join(OUT, "bg.jpg"), quality=90)
    with open(os.path.join(OUT, "manifest.js"), "w", encoding="utf-8") as f:
        f.write("window.SIZES = " + json.dumps(sizes) + ";\n")
    print(len(sizes), "pictures")


if __name__ == "__main__":
    main()
