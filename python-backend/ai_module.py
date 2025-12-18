import ollama
import json

# --- CONFIGURATION ---
MODEL_NAME = 'llama3.2'           #'qwen2.5:7b'

def translate(text, input_lang="Auto", output_lang="English"):
    """
    JSON MODE TRANSLATION (The 'Muzzle').
    Forces the model to output strict JSON data. 
    It PHYSICALLY CANNOT chat or add filler text like "Here is the translation".
    """
    try:
        # 1. Quick Check: If user types English and asks for English, return it.
        # This stops the "Hello -> Spanish" hallucination.
        if input_lang == output_lang and len(text) < 50:
            return {
                "detected_source_language": input_lang,
                "translated_text": text
            }

        # 2. SYSTEM PROMPT (The Rules)
        # We tell it: You are a code generator, NOT a chat assistant.
        system_prompt = (
            f"You are a Translation API. You do not chat. You do not explain. "
            f"You receive text and output a JSON object with a single key: 'translation'.\n"
            f"Target Language: {output_lang}"
        )

        # 3. USER PROMPT (The Request)
        # We give it the text and remind it of the JSON format.
        user_prompt = f"Translate this text:\n{text}"

        # 4. EXECUTE WITH FORMAT='JSON'
        # This is the magic switch.
        response = ollama.chat(
            model=MODEL_NAME, 
            messages=[
                {'role': 'system', 'content': system_prompt},
                {'role': 'user', 'content': user_prompt}
            ],
            format='json',  # <--- THIS STOPS THE CHATTER
            options={
                "temperature": 0.1  # Low creativity
            }
        )

        # 5. PARSE THE OUTPUT
        # The output will look like: { "translation": "Bonjour" }
        json_str = response['message']['content']
        
        try:
            data = json.loads(json_str)
            translated_text = data.get('translation', text)
        except:
            # Fallback if it messes up the JSON slightly
            translated_text = json_str

        # 6. SAFETY: Spanish Hallucination Check
        # If we didn't ask for Spanish, but got "Hola", it's a hallucination.
        if output_lang != "Spanish" and ("Hola" in translated_text or "Buenos" in translated_text):
            if text.lower() == "hello": 
                translated_text = "Hello" # Hard override
            elif output_lang == "English":
                translated_text = text # Just return input if confused

        return {
            "detected_source_language": input_lang, 
            "translated_text": translated_text.strip()
        }
        
    except Exception as e:
        return {
            "detected_source_language": "Error", 
            "translated_text": f"Error: {str(e)}"
        }

def chat_response(message):
    try:
        response = ollama.chat(model=MODEL_NAME, messages=[
            {'role': 'system', 'content': "You are a helpful assistant."},
            {'role': 'user', 'content': message},
        ])
        return response['message']['content']
    except Exception as e:
        return f"Error: {str(e)}"