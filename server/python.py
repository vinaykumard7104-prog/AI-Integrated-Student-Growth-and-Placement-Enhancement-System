import google.generativeai as genai

genai.configure(api_key="")

model = genai.GenerativeModel("gemini-1.5-flash")
res = model.generate_content("Say hello")
print(res.text)
