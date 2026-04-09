import re

c = open('index.html', 'r', encoding='utf-8').read()

replacements = [
    ('Hospitals', '🏥'),
    ('Pharmaceuticals', '💊'),
    ('Research Labs', '🔬'),
    ('Dental Clinics', '🦷'),
    ('Food Processing', '🍔'),
    ('Biotechnology', '🧬'),
    ('Medical Colleges', '🏫'),
    ('Diagnostic Centres', '🩺'),
    ('Ayurveda / AYUSH', '🌿'),
    ('Defense &amp; Govt.', '🏗️'),
]

for label, emoji in replacements:
    pattern = r'(<span class="pill-icon">)[^<]*(</span> ' + re.escape(label) + r')'
    c = re.sub(pattern, r'\g<1>' + emoji + r'\g<2>', c)

open('index.html', 'w', encoding='utf-8').write(c)
print('Done')
