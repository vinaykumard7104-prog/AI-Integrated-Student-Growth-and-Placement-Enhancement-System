import google.generativeai as genai

genai.configure(api_key="")

model = genai.GenerativeModel("models/gemini-pro")

response = model.generate_content("Say hello in one sentence")
print(response.text)
