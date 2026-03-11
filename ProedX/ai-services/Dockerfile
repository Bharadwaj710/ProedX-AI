# Use official Python runtime as a parent image
FROM python:3.10-slim

# Install FFMPEG and the system libraries required by OpenCV (cv2)
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libsm6 \
    libxext6 \
    libgl1 \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory in the container
WORKDIR /app

# Copy requirements and install them
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of your AI service code
COPY . .

# Run the app using gunicorn, binding to Render's dynamic PORT
CMD gunicorn --bind 0.0.0.0:$PORT app:app