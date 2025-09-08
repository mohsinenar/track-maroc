from PIL import Image
import sys
import os

def rotate_arrow(input_path, api_angle):
    # Open the image
    img = Image.open(input_path)

    # Adjust API angle (0°=north) to match arrow (0°=east)
    # and invert for PIL's counter-clockwise rotation
    image_angle = -(api_angle - 90)

    # Rotate (expand=True to prevent cropping)
    rotated = img.rotate(image_angle, expand=True)

    # Save output
    base, ext = os.path.splitext(input_path)
    output_path = f"{base}-{api_angle}{ext}"
    rotated.save(output_path, quality=95)

    print(f"API angle {api_angle}° → rotated image saved as {output_path}")

if __name__ == "__main__":
        for angle in range(0, 365, 5):
            rotate_arrow("/home/mouhcine/projects/ionic-geotracking/public/assets/arrow.png", angle)
