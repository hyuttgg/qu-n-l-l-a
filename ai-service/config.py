import os

class Config:
    # Server Gateway settings
    SERVER_URL = os.getenv("SERVER_URL", "http://localhost:5000")
    
    # AI Model & Low-CPU Optimization
    MODEL_NAME = "YOLOv8n-FireSmoke-CPU.onnx"
    INPUT_SIZE = (416, 416)  # Optimized resolution for 2-core CPU
    CONFIDENCE_THRESHOLD = 0.80
    TARGET_FPS = 10  # Low CPU overhead limit
    
    # Class Mappings
    CLASSES = {
        0: "Fire",
        1: "Smoke",
        2: "Explosion",
        3: "Spark"
    }

    # Camera & Simulation Settings
    CAMERA_ID = "cam-01"
    CAMERA_NAME = "Factory Floor 1 - Android"
    SIMULATE_FIRE = True  # Enable synthetic fire stream generator
