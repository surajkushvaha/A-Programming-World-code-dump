import cv2
import numpy as np
import os

# Ensure the output directory exists
output_dir = r"results"
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

cap = cv2.VideoCapture("./VivaCut_video_1618413535894_HD.mp4")
height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
fps = cap.get(cv2.CAP_PROP_FPS)

# Use raw string literal for the path to avoid path issues
output_path = os.path.join(output_dir, "output.avi")

video_writer = cv2.VideoWriter(output_path, cv2.VideoWriter_fourcc('D', 'I', 'V', 'X'), fps, (width, height))

frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# Use GPU to decode frames using cv2.cuda
for frame_idx in range(frame_count):
    ret, frame = cap.read()

    if not ret:
        break

    # Upload the frame to GPU memory
    gpu_frame = cv2.cuda_GpuMat()
    gpu_frame.upload(frame)

    # Convert the video into a cartoon-styled effect (on GPU)
    cartoon_gpu = cv2.cuda.stylization(gpu_frame, sigma_s=150, sigma_r=0.25)

    # Download the result back to CPU memory
    cartoon_image = cartoon_gpu.download()

    # Write (save) out the frame
    video_writer.write(cartoon_image)

    # Print progress
    if frame_idx % 50 == 0:
        print(f"Processing frame {frame_idx}/{frame_count}")

# Close everything
cap.release()
cv2.destroyAllWindows()
video_writer.release()

print("Video processing complete.")
