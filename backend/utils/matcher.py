import os
import spacy
from openai import OpenAI

# Load spaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    os.system("python -m spacy download en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

# Initialize OpenAI client
client = None
if os.getenv("OPENAI_API_KEY"):
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_skills(text):
    """Extract skills from text using NLP + keyword matching."""
    if not text:
        return set()
    
    doc = nlp(text.lower())
    
    # Expanded skill dictionary
    known_skills = {
        "python", "java", "javascript", "typescript", "c++", "c#", "ruby", "go", "rust", "swift",
        "react", "angular", "vue", "svelte", "node", "nodejs", "express", "django", "flask", "fastapi",
        "sql", "mysql", "postgresql", "mongodb", "redis", "firebase", "sqlite",
        "html", "css", "scss", "sass", "tailwind", "bootstrap", "material-ui",
        "git", "github", "gitlab", "docker", "kubernetes", "aws", "azure", "gcp", "linux",
        "machine learning", "deep learning", "nlp", "computer vision", "data science",
        "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy", "matplotlib",
        "agile", "scrum", "ci/cd", "rest api", "graphql", "microservices",
        "bash", "powershell", "excel", "tableau", "power bi"
    }
    
    skills = set()
    
    # Extract nouns/proper nouns that match known skills
    for token in doc:
        if token.pos_ in ["NOUN", "PROPN"]:
            skill = token.text.lower()
            if skill in known_skills:
                skills.add(skill)
    
    # Direct keyword matching for multi-word skills
    for skill in known_skills:
        if skill in text.lower():
            skills.add(skill)
    
    return skills

def calculate_match(resume_skills, job_skills):
    """Calculate match score using set operations."""
    if not job_skills:
        return 0, [], []
    
    matched = resume_skills.intersection(job_skills)
    missing = job_skills - resume_skills
    
    score = round((len(matched) / len(job_skills)) * 100, 2)
    
    return score, list(missing), list(matched)

def generate_explanation(matched, missing, score):
    """Generate explanation using OpenAI (with fallback)."""
    # Fallback if no API key or OpenAI fails
    fallback = f"Match score: {score}%. "
    if missing:
        fallback += f"Consider learning: {', '.join(missing[:3])}."
    else:
        fallback += "Great job! You have all the key skills."
    
    # Try OpenAI if available
    if not client:
        return fallback
    
    try:
        prompt = f"""You are an AI career coach. Explain why a resume scored {score}% match for a job.

Matched skills: {matched[:5] if matched else 'None'}
Missing skills: {missing[:5] if missing else 'None'}

Provide:
1. A 2-sentence professional explanation of the match
2. One actionable learning recommendation

Keep response under 100 words. Be encouraging but honest."""

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=150,
            temperature=0.3
        )
        
        return response.choices[0].message.content.strip()
        
    except Exception as e:
        print(f"⚠️ OpenAI fallback: {e}")
        return fallback