from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import spacy
nlp = spacy.load("en_core_web_sm")

def extract_skills(text):
    doc = nlp(text.lower())
    # Simple skill extraction: nouns + known tech keywords
    known_skills = {"python", "react", "flask", "sql", "machine learning", "nlp", "git"}
    skills = set()
    for token in doc:
        if token.pos_ in ["NOUN", "PROPN"] or token.text in known_skills:
            skills.add(token.text)
    return skills

def calculate_match(resume_skills, job_skills):
    if not job_skills: return 0, [], []
    matched = resume_skills.intersection(job_skills)
    missing = job_skills - resume_skills
    score = round((len(matched) / len(job_skills)) * 100, 2) if job_skills else 0
    return score, list(missing), list(matched)

def generate_explanation(matched, missing, score):
    if score >= 80: return "Strong match. You meet most core requirements."
    elif score >= 50: return "Partial match. Focus on: " + ", ".join(missing[:3])
    return "Low match. Consider upskilling in: " + ", ".join(missing[:4])