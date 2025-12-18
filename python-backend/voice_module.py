import whisper
import pyttsx3
import os
import uuid
import torch
import subprocess
import requests

whisper_model = None

def preload_model():
    """Forces Whisper AND Llama to load into GPU Memory."""
    global whisper_model
    if whisper_model is None:
        print("⏳ Pre-loading Whisper Model...", flush=True)
        try:
            device = "cuda" if torch.cuda.is_available() else "cpu"
            whisper_model = whisper.load_model("small", device=device)
            print("✅ Whisper Loaded.", flush=True)
        except Exception as e:
            print(f"❌ Whisper Load Failed: {e}", flush=True)

    # Warm up Llama
    try:
        requests.post('http://localhost:11434/api/generate', json={
            "model": "llama3.2", "prompt": "hi", "stream": False
        })
        print("✅ Llama 3.2 Loaded.", flush=True)
    except:
        pass

def convert_to_wav(input_path):
    """Converts audio to clean 16kHz Mono WAV."""
    try:
        output_path = os.path.splitext(input_path)[0] + "_clean.wav"
        command = [
            "ffmpeg", "-y", "-i", input_path, 
            "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", 
            output_path
        ]
        # errors='ignore' prevents crashing on bad frames
        subprocess.run(command, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return output_path
    except Exception as e:
        print(f"Error converting audio: {e}")
        return input_path 

def transcribe_audio(audio_path):
    global whisper_model
    try:
        if not os.path.exists(audio_path):
            return "Error: File not found."

        wav_path = convert_to_wav(audio_path)

        if whisper_model is None:
            preload_model()

        # --- OPTIMIZED WHISPER SETTINGS ---
        result = whisper_model.transcribe(
            wav_path,
            fp16=False,             
            beam_size=5,            
            temperature=0.0,
            
            # 🛑 CRITICAL: This prompt forces Native Script output.
            # If we don't include this, Whisper might default to English translation.
            initial_prompt="Hello, வணக்கம், नमस्ते, Hola, Bonjour. Transcribe exactly what is spoken in the native script.",
            
            # 🛑 CRITICAL: 'transcribe' = Same Language. 'translate' = To English.
            task="transcribe"
        )
        
        full_text = result["text"].strip()
        
        if wav_path != audio_path and os.path.exists(wav_path):
            os.remove(wav_path)

        return full_text if full_text else "Error: Silence detected."

    except Exception as e:
        return f"Error: {str(e)}"

def speak_text(text):
    try:
        engine = pyttsx3.init()
        script_dir = os.path.dirname(os.path.abspath(__file__))
        output_folder = os.path.join(script_dir, "generated_speech")
        if not os.path.exists(output_folder):
            os.makedirs(output_folder)
        
        filename = f"speech_{uuid.uuid4().hex}.wav"
        output_path = os.path.join(output_folder, filename)
        
        engine.save_to_file(text, output_path)
        engine.runAndWait()
        return output_path
    except Exception as e:
        return f"Error: {str(e)}"