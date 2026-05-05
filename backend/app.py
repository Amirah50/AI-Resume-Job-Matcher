from flask import Flask, request, jsonify
from flask_cors import CORS
from utils.pdf_parser import extract_text_from_pdf
from utils.skill_extractor import extract_skills
from utils.matcher import calculate_match, generate_explanation
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__)
CORS(app)

@app.route('/api/match', methods=['POST'])
def match_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    pdf_file = request.files['resume']
    job_desc = request.form.get('job_description', '')
    
    resume_text = extract_text_from_pdf(pdf_file)
    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_desc)
    
    match_score, missing, matched = calculate_match(resume_skills, job_skills)
    explanation = generate_explanation(matched, missing, match_score)
    
    return jsonify({
        "match_score": match_score,
        "matched_skills": matched,
        "missing_skills": missing,
        "explanation": explanation
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)