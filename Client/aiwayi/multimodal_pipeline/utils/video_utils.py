import ffmpeg
import tempfile
from typing import List

def extract_key_frames(video_path: str, max_frames: int = 10) -> List[str]:
    """Extract key frames from video using ffmpeg"""
    try:
        probe = ffmpeg.probe(video_path)
        duration = float(probe["format"]["duration"]) if probe and probe.get("format") else 0.0
        
        if duration <= 0:
            return []
        
        step = max(0.5, duration / max_frames)
        frames = []
        
        for i in range(max_frames):
            ts = min(i * step, duration - 0.1)
            out_path = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg").name
            
            (
                ffmpeg
                .input(video_path, ss=ts)
                .output(out_path, vframes=1)
                .overwrite_output()
                .run(quiet=True)
            )
            frames.append(out_path)
        
        return frames
    except Exception:
        return []

def extract_audio_from_video(video_path: str) -> str:
    """Extract audio track from video"""
    audio_tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".wav").name
    
    try:
        (
            ffmpeg
            .input(video_path)
            .output(audio_tmp, ac=1, ar='16000')
            .overwrite_output()
            .run(quiet=True)
        )
        return audio_tmp
    except Exception as e:
        raise Exception(f"Failed to extract audio: {str(e)}")
