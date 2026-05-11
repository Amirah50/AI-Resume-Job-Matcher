from flask import Flask, request, jsonify
from flask_cors import CORS
from utils.pdf_parser import extract_text_from_pdf
from utils.skill_extractor import extract_skills
from utils.matcher import calculate_match, generate_explanation
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Enable CORS for ALL origins (development only!)
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173", "*"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "ok", 
        "message": "Backend is running!",
        "cors_enabled": True
    })

@app.route('/api/match', methods=['POST', 'OPTIONS'])
def match_resume():
    # Handle preflight OPTIONS request
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        print("📥 Received request to /api/match")
        
        if 'resume' not in request.files:
            print("❌ No resume file in request")
            return jsonify({"error": "No resume file uploaded"}), 400
        
        pdf_file = request.files['resume']
        job_desc = request.form.get('job_description', '')
        
        print(f"📄 File received: {pdf_file.filename}")
        print(f"📝 Job description length: {len(job_desc)}")
        
        if pdf_file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Extract text from PDF
        resume_text = extract_text_from_pdf(pdf_file)
        if not resume_text:
            return jsonify({"error": "Failed to extract text from PDF"}), 500
        
        print(f"✅ Extracted {len(resume_text)} characters from resume")
        
        # Extract skills
        resume_skills = extract_skills(resume_text)
        job_skills = extract_skills(job_desc)
        
        print(f"🎯 Resume skills found: {len(resume_skills)}")
        print(f"💼 Job skills required: {len(job_skills)}")
        
        # Calculate match
        match_score, missing_skills, matched_skills = calculate_match(resume_skills, job_skills)
        
        # Generate explanation
        explanation = generate_explanation(matched_skills, missing_skills, match_score)
        
        result = {
            "match_score": match_score,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "explanation": explanation
        }
        
        print(f"✅ Match score: {match_score}%")
        return jsonify(result)
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting Flask backend on http://127.0.0.1:5000")
    app.run(debug=True, port=5000, host='0.0.0.0')