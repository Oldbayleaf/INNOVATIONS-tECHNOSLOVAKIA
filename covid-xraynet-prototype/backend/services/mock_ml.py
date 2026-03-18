"""
Mock Chest X-Ray classification model using image pixel statistics.
No TensorFlow, no Keras, no GPU required — Pillow + NumPy only.
"""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import colorsys
import random


class MockPulmoModel:

    def predict(self, image_path: str) -> dict:
        """
        Simulates chest X-ray classification based on image brightness.
        Darker X-rays (more opacities) → higher abnormality probability.
        Returns realistic-looking output.
        """
        img = Image.open(image_path).convert('L')  # grayscale
        img_resized = img.resize((224, 224))
        arr = np.array(img_resized, dtype=np.float32) / 255.0

        # Lower mean brightness → more lung opacity → higher abnormality probability
        mean_brightness = float(np.mean(arr))

        # Map brightness 0.3-0.7 to abnormality probability 0.9-0.1
        raw_prob = max(0.05, min(0.97, 1.0 - (mean_brightness - 0.2) * 1.5))

        # Add small random variation to make it look realistic
        variation = random.uniform(-0.05, 0.05)
        abnormality_prob = max(0.03, min(0.97, raw_prob + variation))
        normal_prob = 1.0 - abnormality_prob

        if abnormality_prob >= 0.5:
            # Randomly select a respiratory condition
            label = random.choice(["pneumonia", "tuberculosis", "covid_19", "bronchitis"])
        else:
            label = "normal"
            
        confidence = abnormality_prob if label != "normal" else normal_prob

        return {
            "abnormality_probability": round(abnormality_prob, 4),
            "normal_probability": round(normal_prob, 4),
            "prediction_label": label,
            "confidence_score": round(confidence, 4),
            "model_version": "mock_v1"
        }

    def generate_heatmap(self, image_path: str, output_path: str,
                         abnormality_probability: float) -> str:
        """
        Generates a fake but visually convincing Grad-CAM style heatmap.
        Draws colored ellipses over the lung region of the X-ray.
        Higher abnormality probability → more red/orange. Lower → more yellow/green.
        """
        # Load original and resize
        original = Image.open(image_path).convert('RGB')
        w, h = original.size

        # Create heatmap layer
        heatmap = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(heatmap)

        # Lung region: approximately center-lower portion of chest X-ray
        cx, cy = w // 2, int(h * 0.55)

        # Draw concentric ellipses fading outward
        zones = [
            (0.15, abnormality_probability),           # innermost — hottest
            (0.28, abnormality_probability * 0.75),
            (0.42, abnormality_probability * 0.50),
            (0.56, abnormality_probability * 0.25),    # outermost — coolest
        ]

        for (radius_ratio, intensity) in reversed(zones):
            rx = int(w * radius_ratio * 0.9)
            ry = int(h * radius_ratio * 0.55)

            # Map intensity to color: 0→green(120°), 0.5→yellow(60°), 1→red(0°)
            hue = (1.0 - intensity) * 0.35  # 0.35=green, 0=red in HSV
            r, g, b = colorsys.hsv_to_rgb(hue, 1.0, 1.0)
            alpha = int(180 * intensity + 40)  # more opaque where hotter

            color = (int(r * 255), int(g * 255), int(b * 255), alpha)
            bbox = [cx - rx, cy - ry, cx + rx, cy + ry]
            draw.ellipse(bbox, fill=color)

        # Also draw a smaller secondary zone on right lung
        cx2 = int(w * 0.62)
        for (radius_ratio, intensity) in reversed(zones):
            rx = int(w * radius_ratio * 0.45)
            ry = int(h * radius_ratio * 0.45)
            hue = (1.0 - intensity * 0.85) * 0.35
            r, g, b = colorsys.hsv_to_rgb(hue, 1.0, 1.0)
            alpha = int(160 * intensity + 20)
            color = (int(r * 255), int(g * 255), int(b * 255), alpha)
            bbox = [cx2 - rx, cy - ry, cx2 + rx, cy + ry]
            draw.ellipse(bbox, fill=color)

        # Blur the heatmap so it looks smooth
        blur_radius = max(1, w // 20)
        heatmap = heatmap.filter(ImageFilter.GaussianBlur(radius=blur_radius))

        # Blend: 50% heatmap over original
        blended = original.copy().convert('RGBA')
        blended = Image.alpha_composite(blended, heatmap)
        blended = blended.convert('RGB')
        blended.save(output_path, 'JPEG', quality=90)

        return output_path


# Module-level singleton
model = MockPulmoModel()
