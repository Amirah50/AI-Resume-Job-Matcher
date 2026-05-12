from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class MatchResult(db.Model):
    __tablename__ = 'match_results'
    id = db.Column(db.Integer, primary_key=True)
    resume_filename = db.Column(db.String(100), nullable=False)
    job_title = db.Column(db.String(200))
    match_score = db.Column(db.Float, nullable=False)
    matched_skills = db.Column(db.JSON)
    missing_skills = db.Column(db.JSON)
    explanation = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)