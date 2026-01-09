import google.generativeai as genai

genai.configure(api_key="AIzaSyBfjEpdmFgM0gyNj5tb10o3FdI11Idkfcg")

model = genai.GenerativeModel("models/gemini-pro")

response = model.generate_content("Say hello in one sentence")
print(response.text)
