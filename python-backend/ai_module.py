import ollama
import json


def translate(text, input_lang="Auto", output_lang="English"):

    """
    Docstring for translate
    
    :param text: string
    :param input_lang: string
    :param output_lang: string
    :return: dictionary

    Sends text to Ollama and expects a JSON response containing
    both the translation and the detected language.
    """

    try:
        system_instruction = (
            f"You are a translation engine. You must strictly output valid JSON. "
            f"The JSON object must have exactly two keys: "
            f"'detected_source_language' (string) and 'translated_text' (string). "
            f"CRITICAL RULE: If the user input language is 'Auto', the 'detected_source_language' value "
            f"MUST be the actual name of the language you detected (e.g., 'Spanish', 'French'), NEVER 'Auto'."
        )

        user_prompt = (
            f"Translate the following text from {input_lang} to {output_lang}.\n"
            f"Identify the source language strictly.\n\n"
            f"Text: {text}"
        )

        response = ollama.chat(model='llama3.2', format='json', messages=[
            {'role':'system', 'content': system_instruction},
            {'role': 'user', 'content': user_prompt},
        ])

        result_dict = json.loads(response['message']['content'])
        return result_dict
        
    except Exception as e:
        """
            Error Fallback
        """
        return {
            "detected_source_language": "Error", 
            "translated_text": f"Translation failed: {str(e)}"
        }


def chat_response(message):
    """
    Docstring for chat_response
    
    :param message: text
    :return: string

    Simple chat function. (Kept simple for now, returns string)
    """
    try:
        response = ollama.chat(model='llama3.2', messages=[
            {'role': 'user', 'content': message},
        ])
        return response['message']['content']
    except Exception as e:
        return f"Error: {str(e)}"