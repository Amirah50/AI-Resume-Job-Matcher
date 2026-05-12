from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from datetime import datetime
import os
import json

# 🔧 CRITICAL FIX: Set up absolute paths BEFORE anything else
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
INSTANCE_DIR = os.path.join(BASE_DIR, 'instance')
os.makedirs(INSTANCE_DIR, exist_ok=True)

# Import your utility functions
from utils.pdf_parser import extract_text_from_pdf
from utils.skill_extractor import extract_skills
from utils.matcher import calculate_match, generate_explanation

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Enable CORS for frontend communication
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173", "*"],
        "methods": ["GET", "POST", "OPTIONS", "DELETE"],
        "allow_headers": ["Content-Type"]
    }
})

# ✅ Database Configuration - SQLite with ABSOLUTE path
db_url = os.getenv('DATABASE_URL')
if db_url and db_url.startswith('mysql'):
    # MySQL config (if you switch later)
    app.config['SQLALCHEMY_DATABASE_URI'] = db_url
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
        'pool_pre_ping': True,
        'pool_recycle': 300,
    }
else:
    # SQLite config (default, works instantly)
    db_path = os.path.join(INSTANCE_DIR, 'resume_matcher.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize SQLAlchemy
db = SQLAlchemy(app)

# Database Model
class MatchResult(db.Model):
    __tablename__ = 'match_results'
    
    id = db.Column(db.Integer, primary_key=True)
    resume_filename = db.Column(db.String(255), nullable=False)
    job_title = db.Column(db.String(255), nullable=True)
    job_description = db.Column(db.Text, nullable=True)
    match_score = db.Column(db.Float, nullable=False)
    matched_skills = db.Column(db.JSON, nullable=True)
    missing_skills = db.Column(db.JSON, nullable=True)
    explanation = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'resume_filename': self.resume_filename,
            'job_title': self.job_title,
            'match_score': self.match_score,
            'matched_skills': self.matched_skills or [],
            'missing_skills': self.missing_skills or [],
            'explanation': self.explanation,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Create tables on startup (with safeguard)
with app.app_context():
    try:
        # Ensure instance folder exists (again, for reloader safety)
        os.makedirs(INSTANCE_DIR, exist_ok=True)
        db.create_all()
        print("✅ Database tables created/verified")
        print(f"📁 Database location: {app.config['SQLALCHEMY_DATABASE_URI']}")
    except Exception as e:
        print(f"⚠️ Database setup warning: {e}")

# Health Check Endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "ok",
        "message": "Backend is running!",
        "cors_enabled": True,
        "database": "connected" if db.engine else "disconnected"
    })

# Main Match Endpoint
@app.route('/api/match', methods=['POST', 'OPTIONS'])
def match_resume():
    # Handle preflight OPTIONS request for CORS
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        print("📥 Received request to /api/match")
        
        # Validate file upload
        if 'resume' not in request.files:
            print("❌ No resume file in request")
            return jsonify({"error": "No resume file uploaded"}), 400
        
        pdf_file = request.files['resume']
        job_desc = request.form.get('job_description', '')
        job_title = request.form.get('job_title', 'Custom Job Description')
        
        print(f"📄 File received: {pdf_file.filename}")
        print(f"📝 Job description length: {len(job_desc)}")
        
        if pdf_file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({"error": "Only PDF files are supported"}), 400
        
        # Extract text from PDF
        resume_text = extract_text_from_pdf(pdf_file)
        if not resume_text:
            return jsonify({"error": "Failed to extract text from PDF"}), 500
        
        print(f"✅ Extracted {len(resume_text)} characters from resume")
        
        # Extract skills using NLP
        resume_skills = extract_skills(resume_text)
        job_skills = extract_skills(job_desc)
        
        print(f"🎯 Resume skills found: {len(resume_skills)}")
        print(f"💼 Job skills required: {len(job_skills)}")
        
        # Calculate match score
        match_score, missing_skills, matched_skills = calculate_match(resume_skills, job_skills)
        
        # Generate AI explanation (OpenAI XAI)
        explanation = generate_explanation(matched_skills, missing_skills, match_score)
        
        # Prepare result
        result = {
            "match_score": match_score,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "explanation": explanation
        }
        
        # Save to database
        try:
            new_match = MatchResult(
                resume_filename=pdf_file.filename,
                job_title=job_title,
                job_description=job_desc[:1000] if job_desc else None,
                match_score=match_score,
                matched_skills=matched_skills,
                missing_skills=missing_skills,
                explanation=explanation
            )
            db.session.add(new_match)
            db.session.commit()
            result['match_id'] = new_match.id
            print(f"💾 Saved match result to database (ID: {new_match.id})")
        except Exception as db_error:
            print(f"⚠️ Failed to save to database: {db_error}")
            db.session.rollback()
            # Don't fail the request if DB save fails
        
        print(f"✅ Match score: {match_score}%")
        return jsonify(result)
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# Get Match History Endpoint
@app.route('/api/history', methods=['GET'])
def get_history():
    try:
        limit = request.args.get('limit', 10, type=int)
        results = MatchResult.query.order_by(MatchResult.created_at.desc()).limit(limit).all()
        
        return jsonify({
            "count": len(results),
            "results": [r.to_dict() for r in results]
        })
    except Exception as e:
        print(f"❌ History error: {e}")
        return jsonify({"error": "Failed to fetch history"}), 500

# Get Single Match Result Endpoint
@app.route('/api/history/<int:match_id>', methods=['GET'])
def get_match(match_id):
    try:
        result = MatchResult.query.get_or_404(match_id)
        return jsonify(result.to_dict())
    except Exception as e:
        return jsonify({"error": "Match not found"}), 404

# Delete Match Result Endpoint
@app.route('/api/history/<int:match_id>', methods=['DELETE'])
def delete_match(match_id):
    try:
        result = MatchResult.query.get_or_404(match_id)
        db.session.delete(result)
        db.session.commit()
        return jsonify({"message": "Match deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete match"}), 500

# Sample Jobs Endpoint (for demo/testing)
@app.route('/api/jobs', methods=['GET'])
def get_sample_jobs():
    sample_jobs = [
        {
            "id": 1,
            "title": "Frontend Developer",
            "company": "Tech Corp",
            "description": "We're looking for a React developer with TypeScript, Tailwind CSS, and REST API experience. Knowledge of Git, CI/CD, and agile methodologies is a plus.",
            "skills": ["react", "typescript", "tailwind", "git", "rest api", "javascript", "html", "css"]
        },
        {
            "id": 2,
            "title": "Data Analyst",
            "company": "DataCo",
            "description": "Seeking a data analyst proficient in Python, SQL, Pandas, and Tableau. Experience with statistical analysis and Excel required.",
            "skills": ["python", "sql", "pandas", "tableau", "excel", "statistics", "data visualization"]
        },
        {
            "id": 3,
            "title": "Machine Learning Engineer",
            "company": "AI Labs",
            "description": "Build ML models using TensorFlow/PyTorch. Experience with NLP, computer vision, Docker, and AWS cloud deployment preferred.",
            "skills": ["python", "tensorflow", "pytorch", "machine learning", "nlp", "docker", "aws", "scikit-learn"]
        }
    ]
    return jsonify(sample_jobs)

# Error Handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == '__main__':
    print("🚀 Starting Flask backend on http://127.0.0.1:5000")
    print(f"📊 Database: {app.config['SQLALCHEMY_DATABASE_URI']}")
    print(f"🤖 OpenAI API: {'configured' if os.getenv('OPENAI_API_KEY') else 'not set'}")
    
    # Run without reloader to avoid path issues during development
    app.run(debug=True, port=5000, host='0.0.0.0', use_reloader=False)