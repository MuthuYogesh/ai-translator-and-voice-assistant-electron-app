import sys
import json
import os
import PyPDF2
import ai_module 
import voice_module # Import the new module

def read_file_content(file_path):
    """Helper to extract text from .txt or .pdf"""
    if not os.path.exists(file_path):
        return None
    
    ext = os.path.splitext(file_path)[1].lower()
    
    try:
        if ext == '.pdf':
            text = ""
            with open(file_path, 'rb') as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    text += page.extract_text() + "\n"
            return text
        else:
            # Assume plain text for others
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
    except Exception as e:
        return f"Error reading file: {str(e)}"

def main():
    # React shows Loader during this time (approx 5-10s)
    voice_module.preload_model()
    
    # 2. SIGNAL READY
    print("ENGINE_READY", flush=True)
    while True:
        try:
            line = sys.stdin.readline()
            if not line: break
            
            payload = json.loads(line)
            tool = payload.get("tool")
            
            # --- INPUT PRE-PROCESSING (Handle Files) ---
            # If a file path is provided, we read it and OVERWRITE the 'text' variable
            file_path = payload.get("filePath")
            text = payload.get("text")
            
            if file_path:
                file_content = read_file_content(file_path)
                if file_content:
                    # If user typed text too (e.g., "Summarize this"), prepend it
                    if text:
                        text = f"{text}\n\nFile Content:\n{file_content}"
                    else:
                        text = file_content

            # --- ROUTING ---
            result = None

            if tool == "translation":
                input_lang = payload.get("input_lang", "Auto")
                output_lang = payload.get("output_lang", "English")
                result = ai_module.translate(text, input_lang, output_lang)

            elif tool == "chat":
                result = ai_module.chat_response(text)
            
            # NEW: Voice Tools
            elif tool == "voice-transcribe":
                audio_path = payload.get("audioPath")
                transcription = voice_module.transcribe_audio(audio_path)
                result = transcription # Just return the string
                
            elif tool == "voice-speak":
                text_to_speak = payload.get("text")
                audio_file = voice_module.speak_text(text_to_speak)
                result = audio_file # Return path to the file
            
            else:
                result = {"error": f"Unknown tool: {tool}"}

            print(json.dumps(result))
            sys.stdout.flush()

        except Exception as e:
            print(json.dumps({"error": str(e)}))
            sys.stdout.flush()

if __name__ == "__main__":
    main()