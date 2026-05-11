import spacy
import os

# Load spaCy model (downloads if missing)
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    os.system("python -m spacy download en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

def extract_skills(text):
    """Extract skills from text using NLP."""
    if not text:
        return set()
    
    doc = nlp(text.lower())
    
    # Common tech skills to look for
    known_skills = {
        "python", "java", "javascript", "typescript", "c++", "c#", "ruby", "go", "rust",
        "react", "angular", "vue", "node", "nodejs", "express", "django", "flask", "fastapi",
        "sql", "mysql", "postgresql", "mongodb", "redis", "firebase",
        "html", "css", "scss", "tailwind", "bootstrap",
        "git", "docker", "kubernetes", "aws", "azure", "gcp",
        "machine learning", "deep learning", "nlp", "computer vision",
        "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
        "agile", "scrum", "ci/cd", "rest api", "graphql",
        "linux", "bash", "powershell"
    }
    
    skills = set()
    
    # Extract nouns and proper nouns that match known skills
    for token in doc:
        if token.pos_ in ["NOUN", "PROPN"]:
            skill = token.text.lower()
            if skill in known_skills:
                skills.add(skill)
    
    # Check for multi-word skills (simple check)
    for skill in known_skills:
        if skill in text.lower():
            skills.add(skill)
    
    return skills