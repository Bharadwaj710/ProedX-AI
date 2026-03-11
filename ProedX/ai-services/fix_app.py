import os

file_path = r"d:\ProedX-AI\ProedX\ai-services\app.py"

with open(file_path, "r", encoding="utf-8") as f:
    lines = f.readlines()

new_lines = lines[:542] + lines[739:]

with open(file_path, "w", encoding="utf-8") as f:
    f.writelines(new_lines)

print("Fixed app.py successfully!")
