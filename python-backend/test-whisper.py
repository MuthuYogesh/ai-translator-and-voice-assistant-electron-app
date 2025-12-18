import whisper
import sys
import torch

TEST_FILE = "sample2.mp3" # Your MP3 file

def test_transcription(file_path):
    print(f"--- Testing File: {file_path} ---")
    try:
        print("⏳ Loading Standard Whisper Model...")
        model = whisper.load_model("small", device="cuda" if torch.cuda.is_available() else "cpu")
        print("✅ Model Loaded.")

        print("🔍 Transcribing...")
        # Force FP32 (fp16=False) to prevent "Silence" bugs on older cards
        result = model.transcribe(file_path, fp16=False)

        print("\n--- RESULT ---")
        print(result["text"].strip())

    except Exception as e:
        print(f"❌ ERROR: {e}")

if __name__ == "__main__":
    target_file = sys.argv[1] if len(sys.argv) > 1 else TEST_FILE
    test_transcription(target_file)