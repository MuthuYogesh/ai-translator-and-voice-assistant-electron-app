import argparse
import sys
import json  # <--- CRITICAL IMPORT
import ai_module 

def main():
    # 1. Setup the "Menu" of accepted arguments
    parser = argparse.ArgumentParser(description="AI Engine for Electron App")
    
    parser.add_argument("--tool", type=str, required=True, help="The tool to use (translation, chat, etc)")
    parser.add_argument("--text", type=str, help="The input text to process")
    parser.add_argument("--input_lang", type=str, default="Auto", help="Source language")
    parser.add_argument("--output_lang", type=str, default="English", help="Target language")
    
    # Parse the arguments sent by Electron
    args = parser.parse_args()
    
    # 2. Route the request to the right worker
    if args.tool == "translation":
        if not args.text:
            # We print an error JSON so Electron knows what happened
            error_response = {"error": "Text argument is required"}
            print(json.dumps(error_response))
            return
            
        # Call the function (Returns a Python Dictionary now)
        result_dict = ai_module.translate(args.text, args.input_lang, args.output_lang)
        
        # CRITICAL: Convert Python Dict -> JSON String for Electron
        print(json.dumps(result_dict))

    elif args.tool == "chat":
        if not args.text:
            print("Error: --text is required for chat")
            return
            
        # Chat still returns a simple string (for now)
        result = ai_module.chat_response(args.text)
        print(result)
        
    else:
        print(f"Error: Unknown tool '{args.tool}'")

    sys.stdout.flush()

if __name__ == "__main__":
    main()