"""
Generate synthetic chest X-ray images for testing the demo.
Uses Pillow only — no external dependencies.
"""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import random


def create_sample_xray(filename="sample_xray.jpg", has_opacity=True):
    """Create a synthetic grayscale image resembling a chest X-ray."""
    w, h = 512, 512
    img = Image.new('L', (w, h), color=20)
    draw = ImageDraw.Draw(img)

    # Rib cage (white curved lines)
    for i in range(6):
        y = 120 + i * 45
        draw.arc([60, y-20, 220, y+30], start=200, end=340, fill=180, width=3)
        draw.arc([292, y-20, 452, y+30], start=200, end=340, fill=180, width=3)

    # Spine (vertical white line center)
    draw.rectangle([248, 80, 264, 420], fill=200)

    # Lungs (lighter gray areas)
    draw.ellipse([70, 90, 240, 380], fill=80)
    draw.ellipse([272, 90, 440, 380], fill=80)

    if has_opacity:
        for _ in range(random.randint(3, 6)):
            cx = random.randint(80, 230) if random.random() > 0.5 else random.randint(282, 430)
            cy = random.randint(150, 340)
            r = random.randint(20, 50)
            opacity_brightness = random.randint(140, 200)
            draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=opacity_brightness)

    # Heart shadow (center-left)
    draw.ellipse([200, 200, 310, 360], fill=50)

    # Smooth
    img = img.filter(ImageFilter.GaussianBlur(radius=2))

    # Add subtle noise
    arr = np.array(img, dtype=np.float32)
    noise = np.random.normal(0, 5, arr.shape)
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr)

    img.save(filename, 'JPEG', quality=90)
    print(f"Sample X-ray created: {filename}")
    return filename


if __name__ == "__main__":
    create_sample_xray("../sample_xray.jpg", has_opacity=True)
    create_sample_xray("../sample_xray_normal.jpg", has_opacity=False)
