import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()
genai.configure(api_key=os.getenv("AIzaSyBfjEpdmFgM0gyNj5tb10o3FdI11Idkfcg"))

models = genai.list_models()
for m in models:
    print(m.name, m.supported_generation_methods)
