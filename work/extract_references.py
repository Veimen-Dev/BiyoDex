from docx import Document
import re

path = r"C:\Users\Admin\Downloads\BiyoDex_Philippine_Medicinal_Plants_Research_Dossier.docx"
document = Document(path)
plant = ""
collecting = False
for paragraph in document.paragraphs:
    text = paragraph.text.strip()
    if text.startswith("E. References and Claims"):
        collecting = True
        print(f"\n## {plant}")
        continue
    if collecting and (text.startswith("A. Taxonomy and Names") or text.startswith("C. Geographic Evidence")):
        collecting = False
    if not collecting and re.match(r"^\d+\. (?:Akapulko|Ampalaya|Bawang|Bayabas|Lagundi|Niyog|Sambong|Tsaang|Ulasimang|Yerba)", text):
        plant = text
    if collecting and text:
        print(text)
