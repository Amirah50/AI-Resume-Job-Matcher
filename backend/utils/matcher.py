from utils.skill_extractor import extract_skills

def calculate_match(resume_skills, job_skills):
    """Calculate match score between resume and job skills."""
    if not job_skills:
        return 0, [], []
    
    matched = resume_skills.intersection(job_skills)
    missing = job_skills - resume_skills
    
    score = round((len(matched) / len(job_skills)) * 100, 2) if job_skills else 0
    
    return score, list(missing), list(matched)

def generate_explanation(matched, missing, score):
    """Generate simple explanation of the match."""
    if score >= 80:
        return f"Excellent match! You have {len(matched)} out of {len(matched) + len(missing)} required skills. You're a strong candidate."
    elif score >= 60:
        return f"Good match! You have {len(matched)} key skills. Consider learning: {', '.join(missing[:3])} to improve your chances."
    elif score >= 40:
        return f"Moderate match. You have some required skills but missing: {', '.join(missing[:4])}. Focus on upskilling in these areas."
    else:
        return f"Low match. You're missing several key skills: {', '.join(missing[:5])}. Consider targeted learning in these areas."