import os
import re
import json
import pdfplumber
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process
from crewai.llm import LLM
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.units import inch
from datetime import datetime
from passlib.context import CryptContext
from jose import jwt
from pydantic import BaseModel
import shutil

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "bvp-aims-secret-key-2024"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
USERS_FILE = "users.json"

def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, "r") as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f)

def create_token(data: dict):
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        return None

def extract_resume_text(pdf_path):
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text()
    return text

def calculate_score(resume_text, company):
    text = resume_text.lower()

    # Technical Skills Score
    languages = ["c ", "c++", "python", "java ", "javascript", "bash", "sql", "kotlin", "go ", "rust"]
    frameworks = ["node.js", "express", "react", "flask", "django", "mongodb", "mysql", "postgresql", "spring", "docker"]
    tools = ["git", "github", "linux", "postman", "docker", "aws", "azure", "kubernetes", "jenkins", "wireshark"]
    concepts = ["dsa", "data structures", "oops", "networking", "tcp", "os concepts", "rest api", "microservices", "agile", "ci/cd"]
    certifications = ["nptel", "coursera", "udemy", "edx", "certification", "certified", "hackerrank", "leetcode"]

    lang_count = sum(1 for l in languages if l in text)
    fw_count = sum(1 for f in frameworks if f in text)
    tool_count = sum(1 for t in tools if t in text)
    concept_count = sum(1 for c in concepts if c in text)
    cert_count = sum(1 for c in certifications if c in text)

    tech_score = 40 + (lang_count * 5) + (fw_count * 4) + (tool_count * 3) + (concept_count * 4) + (cert_count * 2)

    # Company specific bonus
    company_tech = {
        "C-DAC": ["linux", "c ", "c++", "networking", "tcp", "embedded", "os", "kernel", "bash", "wireshark"],
        "NIC": ["linux", "cybersecurity", "sql", "networking", "open source", "government", "security"],
        "TCS": ["java", "sql", "agile", "spring", "microservices", "system design"],
        "Infosys": ["java", "selenium", "automation", "cloud", "ai", "testing"],
        "Wipro": ["aws", "docker", "devops", "azure", "cloud", "kubernetes", "ci/cd"],
    }

    company_skills = company_tech.get(company, [])
    matched = sum(1 for s in company_skills if s in text)
    tech_score = min(tech_score + (matched * 3), 100)

    # Projects Score
    deployed_urls = ["onrender.com", "github.io", "netlify.app", "vercel.app", "herokuapp.com", "railway.app", "render.com"]
    deployed_count = sum(1 for url in deployed_urls if url in text)

    metrics = ["50+", "100+", "20+", "30+", "40+", "users", "students", "uptime", "reduced", "improved", "%"]
    metric_count = sum(1 for m in metrics if m in text)

    project_keywords = ["built", "developed", "implemented", "created", "designed", "deployed"]
    project_count = len(set([kw for kw in project_keywords if text.count(kw) > 0]))

    if deployed_count >= 3:
        proj_score = 85
    elif deployed_count == 2:
        proj_score = 75
    elif deployed_count == 1:
        proj_score = 62
    else:
        proj_score = 45

    proj_score += min(metric_count * 2, 12)
    proj_score += min(project_count * 1, 5)
    proj_score = min(proj_score, 100)

    # Communication Score
    comm_score = 40
    if any(w in text for w in ["objective", "summary", "seeking", "passionate"]):
        comm_score += 10
    metric_words = ["%", "50+", "100+", "20+", "reduced", "improved", "increased", "users", "students"]
    comm_score += min(sum(1 for m in metric_words if m in text) * 4, 25)
    if "soft skills" in text:
        comm_score += 5
    if "languages" in text and ("english" in text or "hindi" in text):
        comm_score += 5
    if cert_count > 0:
        comm_score += min(cert_count * 3, 10)
    comm_score = min(comm_score, 100)

    # Overall weighted
    overall = int((tech_score * 0.4) + (proj_score * 0.35) + (comm_score * 0.25))

    return {
        "technical": tech_score,
        "projects": proj_score,
        "communication": comm_score,
        "overall": overall
    }

def generate_pdf_report(analysis, company, output_path):
    doc = SimpleDocTemplate(output_path, pagesize=A4)
    styles = getSampleStyleSheet()
    story = []
    title_style = ParagraphStyle('Title', parent=styles['Title'], fontSize=24, textColor=colors.HexColor('#10b981'), spaceAfter=10)
    heading_style = ParagraphStyle('Heading', parent=styles['Heading2'], fontSize=14, textColor=colors.HexColor('#10b981'), spaceAfter=8, spaceBefore=16)
    normal_style = ParagraphStyle('Normal', parent=styles['Normal'], fontSize=11, textColor=colors.HexColor('#333333'), spaceAfter=6, leading=16)
    story.append(Paragraph("BVP-AIMS", title_style))
    story.append(Paragraph("Banasthali Vidyapith AI Placement & Internship Management System", normal_style))
    story.append(Paragraph(f"Analysis Report — {company}", heading_style))
    story.append(Spacer(1, 0.3 * inch))
    for line in analysis.split("\n"):
        line = line.strip()
        if not line:
            story.append(Spacer(1, 0.1 * inch))
        elif line.endswith(":") and len(line) < 40:
            story.append(Paragraph(line, heading_style))
        else:
            story.append(Paragraph(line, normal_style))
    doc.build(story)

def save_analysis_data(company, scores):
    data_file = "tpo_data.json"
    if os.path.exists(data_file):
        with open(data_file, "r") as f:
            data = json.load(f)
    else:
        data = []
    data.append({"company": company, "scores": scores, "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M")})
    with open(data_file, "w") as f:
        json.dump(data, f)

my_llm = LLM(
    model="groq/llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.3
)

@app.get("/")
def home():
    return {"message": "BVP-AIMS Backend is Live!"}

class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str = "student"

class UserLogin(BaseModel):
    email: str
    password: str

@app.post("/register")
async def register(user: UserRegister):
    users = load_users()
    if user.email in users:
        return {"status": "error", "message": "Email already exists!"}
    hashed_password = pwd_context.hash(user.password)
    users[user.email] = {"name": user.name, "email": user.email, "password": hashed_password, "role": user.role}
    save_users(users)
    token = create_token({"email": user.email, "role": user.role, "name": user.name})
    return {"status": "success", "message": "Registration successful!", "token": token, "user": {"name": user.name, "email": user.email, "role": user.role}}

@app.post("/login")
async def login(user: UserLogin):
    users = load_users()
    if user.email not in users:
        return {"status": "error", "message": "Email not found!"}
    if not pwd_context.verify(user.password, users[user.email]["password"]):
        return {"status": "error", "message": "Wrong password!"}
    user_data = users[user.email]
    token = create_token({"email": user.email, "role": user_data["role"], "name": user_data["name"]})
    return {"status": "success", "message": "Login successful!", "token": token, "user": {"name": user_data["name"], "email": user.email, "role": user_data["role"]}}

@app.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    company: str = Form("C-DAC")
):
    file_path = f"uploads/{file.filename}"
    os.makedirs("uploads", exist_ok=True)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    resume_text = extract_resume_text(file_path)

    # Calculate scores using our own logic
    calculated_scores = calculate_score(resume_text, company)

    researcher = Agent(
        role='Banasthali Placement Researcher',
        goal=f'Analyze student resume for {company} placement at Banasthali Vidyapith.',
        backstory='Expert at Banasthali placement cell with deep knowledge of C-DAC, NIC, TCS requirements.',
        verbose=False,
        allow_delegation=False,
        llm=my_llm
    )

    coder = Agent(
        role='Technical Mentor',
        goal=f'Suggest project improvements for {company} based on resume.',
        backstory='Senior developer who knows exactly what C-DAC, NIC and TCS look for in freshers.',
        verbose=False,
        allow_delegation=False,
        llm=my_llm
    )

    reviewer = Agent(
        role='Interview Coach',
        goal='Create final personalized interview preparation plan.',
        backstory='Experienced interview coach at Banasthali with 100+ successful placements in C-DAC and NIC.',
        verbose=False,
        allow_delegation=False,
        llm=my_llm
    )

    task1 = Task(
        description=f"""
You are a senior Banasthali Vidyapith student personally guiding your junior for {company} placement.

RESUME CONTENT:
{resume_text}

NOTE: The scores have already been calculated. Use these exact scores:
- Technical Skills: {calculated_scores['technical']}/100
- Projects: {calculated_scores['projects']}/100
- Communication: {calculated_scores['communication']}/100
- Overall Readiness: {calculated_scores['overall']}/100

Your job is to explain WHY these scores were given and provide personalized analysis.

OUTPUT FORMAT — use EXACTLY:

SCORE:
- Technical Skills: {calculated_scores['technical']}/100
- Projects: {calculated_scores['projects']}/100
- Communication: {calculated_scores['communication']}/100
- Overall Readiness: {calculated_scores['overall']}/100

SCORE REASONS:
- Technical Skills is {calculated_scores['technical']} because: (list exact technologies found in resume and what {company} specific tech is present/missing)
- Projects is {calculated_scores['projects']} because: (name exact projects from resume — mention deployed URLs found — mention impact metrics)
- Communication is {calculated_scores['communication']} because: (mention exact metrics found like "50+ students" — mention if summary present)
- Overall Readiness is {calculated_scores['overall']} because: (compare THIS student's actual skills with {company} requirements)

STRENGTHS:
- (exact skill/project/achievement from resume)
- (exact skill/project/achievement from resume)
- (exact skill/project/achievement from resume)

SKILL GAPS for {company}:
- Gap 1: [specific skill missing for {company}]
  WHY {company} needs it: [exact reason]
  How to learn: [specific resource]

- Gap 2: [specific skill missing for {company}]
  WHY {company} needs it: [exact reason]
  How to learn: [specific resource]

- Gap 3: [specific skill missing for {company}]
  WHY {company} needs it: [exact reason]
  How to learn: [specific resource]

Company-specific gap guidelines:
- C-DAC: embedded C, Linux kernel, networking protocols, GATE concepts
- NIC: cybersecurity, government portal tech, open source tools, Linux admin
- TCS: Java/Spring Boot, SQL databases, agile methodology, system design
- Infosys: automation testing (Selenium), AI/ML basics, cloud fundamentals
- Wipro: AWS/Azure, Docker, CI/CD pipelines, DevOps tools

SENIOR ADVICE for {company}:
- Advice 1: [specific to {company} selection process]
- Advice 2: [last week preparation advice for this student]

CRITICAL: Use EXACTLY the scores provided above. Do not change them.
        """,
        expected_output="Analysis with exact provided scores and personalized advice.",
        agent=researcher
    )

    task2 = Task(
        description=f"""
You are a senior developer at {company} reviewing your Banasthali junior's resume.

RESUME CONTENT:
{resume_text}

STEP 1: Read resume and extract exact project names and tech stack.

STEP 2: IMPROVE EXISTING PROJECTS
Give ONE improvement per project. Do not repeat any project.

Format:
PROJECT IMPROVEMENTS:
1. Project: [exact project name from resume]
   Current: [what it currently does]
   Add for {company}: [specific feature for {company}]
   Why {company} cares: [exact reason]
   How to add: [2-3 technical steps]

STEP 3: RECOMMEND NEW PROJECTS
RECOMMENDED PROJECTS FOR {company}:
1. Project Name: [name]
   Why this fits you: [skills from THIS student's resume]
   What to build: [description]
   Tech Stack: [student's existing tech + max 2 new]
   New to learn: [1-2 new things]
   Why {company} will love it: [reason]
   Time to build: [estimate]

2. Project Name: [name]
   Why this fits you: [skills from THIS student's resume]
   What to build: [description]
   Tech Stack: [student's existing tech + max 2 new]
   New to learn: [1-2 new things]
   Why {company} will love it: [reason]
   Time to build: [estimate]
        """,
        expected_output="Project improvements and 2 recommended projects.",
        agent=coder
    )

    task3 = Task(
        description=f"""
You are a Banasthali senior who cleared {company} last year.

PART 1 — 7-DAY PLAN:
7-DAY PLAN:
Day 1: [topic] | WHY: [reason for {company}] | Resource: [specific resource]
Day 2: [topic] | WHY: [reason for {company}] | Resource: [specific resource]
Day 3: [topic] | WHY: [reason for {company}] | Resource: [specific resource]
Day 4: [topic] | WHY: [reason for {company}] | Resource: [specific resource]
Day 5: [topic] | WHY: [reason for {company}] | Resource: [specific resource]
Day 6: [topic] | WHY: [reason for {company}] | Resource: [specific resource]
Day 7: Mock test + revision | WHY: Final prep | Resource: [mock test for {company}]

SENIOR ADVICE:
Tip 1: [specific advice about {company} selection process]
Tip 2: [what surprised you in {company} interview]
Tip 3: [last week preparation advice for this student]
Tip 4: [one thing most students miss for {company}]

COMMUNICATION TIPS:
Tip 1: [resume-specific communication improvement]
Tip 2: [specific metric they should add based on their projects]
Tip 3: [interview communication tip specific to {company}]
        """,
        expected_output="7-day plan + 4 senior advice tips + 3 communication tips.",
        agent=reviewer
    )

    crew = Crew(
        agents=[researcher, coder, reviewer],
        tasks=[task1, task2, task3],
        process=Process.sequential
    )

    crew.kickoff()

    researcher_output = str(task1.output) if task1.output else ""
    coder_output = str(task2.output) if task2.output else ""
    reviewer_output = str(task3.output) if task3.output else ""

    full_analysis = f"{researcher_output}\n\n{coder_output}\n\n{reviewer_output}"

    # Use calculated scores — not AI scores
    scores_data = calculated_scores

    save_analysis_data(company, scores_data)

    os.makedirs("reports", exist_ok=True)
    pdf_filename = f"reports/BVP_AIMS_{company}_Report.pdf"
    generate_pdf_report(full_analysis, company, pdf_filename)

    return {
        "status": "success",
        "company": company,
        "analysis": full_analysis,
        "pdf_url": f"/download-report/{company}"
    }

@app.get("/download-report/{company}")
def download_report(company: str):
    pdf_path = f"reports/BVP_AIMS_{company}_Report.pdf"
    if os.path.exists(pdf_path):
        return FileResponse(pdf_path, media_type="application/pdf", filename=f"BVP_AIMS_{company}_Report.pdf")
    return {"error": "Report not found"}

@app.post("/mock-interview")
async def mock_interview(company: str = Form("C-DAC")):
    interviewer = Agent(
        role='Technical Interviewer',
        goal=f'Generate real interview questions for {company}',
        backstory=f'You are a senior technical interviewer at {company} India with 10 years experience.',
        verbose=False,
        allow_delegation=False,
        llm=my_llm
    )

    task = Task(
        description=f"""
    You are a senior technical interviewer at {company} India with 10 years of experience.
    Generate 10 REAL technical interview questions specifically for {company}.

    Company-specific guidelines:
    - C-DAC: Focus on OS concepts, C/C++, networking protocols, embedded systems, GATE-level questions
    - NIC: Focus on Linux commands, cybersecurity, networking, SQL, government tech systems
    - TCS: Focus on Java, OOPs, SQL, data structures, NQT pattern, aptitude-based coding
    - Infosys: Focus on Python/Java, logical reasoning, InfyTQ pattern, automation basics
    - Wipro: Focus on cloud basics, DevOps concepts, NLTH pattern, coding problems

    IMPORTANT: Questions must be DIFFERENT for each company.
    C-DAC questions should be about embedded/OS/networking.
    TCS questions should be about Java/SQL/OOPs.
    NIC questions should be about Linux/security/networking.

    Format strictly:
    Q1: (question specific to {company})
    Q2: (question specific to {company})
    Q3: (question specific to {company})
    Q4: (question specific to {company})
    Q5: (question specific to {company})
    Q6: (question specific to {company})
    Q7: (question specific to {company})
    Q8: (question specific to {company})
    Q9: (question specific to {company})
    Q10: (question specific to {company})

    Only questions, no answers. One line per question.
        """,
        expected_output="10 company-specific interview questions.",
        agent=interviewer
    )

    crew = Crew(agents=[interviewer], tasks=[task], process=Process.sequential)
    crew.kickoff()
    questions_output = str(task.output) if task.output else ""
    return {"status": "success", "company": company, "questions": questions_output}

@app.get("/tpo-data")
def get_tpo_data():
    data_file = "tpo_data.json"
    if os.path.exists(data_file):
        with open(data_file, "r") as f:
            data = json.load(f)
        return {"status": "success", "data": data}
    return {"status": "success", "data": []}

@app.post("/internship-match")
async def internship_match(
    file: UploadFile = File(...),
    location: str = Form("Any")
):
    file_path = f"uploads/{file.filename}"
    os.makedirs("uploads", exist_ok=True)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    resume_text = extract_resume_text(file_path)

    matcher = Agent(
        role='Internship Placement Advisor',
        goal='Match student skills with best internship companies',
        backstory='Expert career advisor at Banasthali Vidyapith with knowledge of 50+ internship companies.',
        verbose=False,
        allow_delegation=False,
        llm=my_llm
    )

    task = Task(
        description=f"""
    You are a Banasthali Vidyapith internship advisor.

    Student Resume:
    {resume_text}

    Location Preference: {location}

    STEP 1: Extract from resume:
    - Programming languages the student knows
    - Frameworks and technologies
    - Project types (web, system, AI, etc.)
    - Any certifications

    STEP 2: Based on THEIR SPECIFIC TECH STACK, match companies:

    If student knows Node.js/Express/MongoDB → suggest web-focused companies
    If student knows C/C++/Linux → suggest C-DAC, DRDO, ISRO, NTPC
    If student knows Python/ML → suggest AI-focused companies
    If student knows Java/Spring → suggest TCS, Infosys, Wipro
    If student knows React/Frontend → suggest product companies
    If student knows SQL/Database → suggest banking/finance companies

    STEP 3: Location filter — {location}
    If location is "Any" → suggest best matching regardless of city
    If specific city → ONLY suggest companies that hire in that city

    STEP 4: Give 3 DIFFERENT companies — not same type

    Company pool:
    TCS, Infosys, Wipro, HCL, Tech Mahindra, C-DAC, NIC, DRDO, ISRO, BSNL,
    Accenture, Cognizant, Capgemini, Mphasis, Hexaware, Persistent Systems,
    Zensar, Tata Elxsi, KPIT, Quick Heal, Oracle, IBM, Paytm, Jio, NTPC, BHEL

    Format strictly:
    MATCH 1:
    Company: (name — must match student's PRIMARY tech stack)
    Why matches your profile: (mention 2-3 EXACT skills from THIS student's resume)
    Location: (specific city — must match {location} preference)
    Timing: (which months they come to Banasthali)
    Preparation tip: (one specific actionable tip for this company)

    MATCH 2:
    Company: (DIFFERENT company from Match 1 — different domain)
    Why matches your profile: (mention EXACT skills from THIS student's resume)
    Location: (specific city)
    Timing: (months)
    Preparation tip: (specific tip)

    MATCH 3:
    Company: (DIFFERENT company — stretch goal for student)
    Why matches your profile: (mention EXACT skills)
    Location: (specific city)
    Timing: (months)
    Preparation tip: (specific tip)

    CRITICAL RULES:
    - All 3 companies must be DIFFERENT from each other
    - Each company must match student's ACTUAL tech stack
    - A Node.js student should NOT get C-DAC as top match
    - A C/Linux student should NOT get web companies as top match
    - Location {location} must be respected
    - Never suggest same company twice
        """,
        expected_output="3 different personalized company matches based on actual resume skills.",
        agent=matcher
    )

    crew = Crew(agents=[matcher], tasks=[task], process=Process.sequential)
    crew.kickoff()
    output = str(task.output) if task.output else ""
    return {"status": "success", "location": location, "matches": output}

@app.post("/evaluate-interview")
async def evaluate_interview(
    company: str = Form(...),
    questions_and_answers: str = Form(...)
):
    evaluator = Agent(
        role='Technical Interview Evaluator',
        goal=f'Evaluate student answers for {company} interview',
        backstory=f'Senior interviewer at {company} with 10 years experience evaluating freshers.',
        verbose=False,
        allow_delegation=False,
        llm=my_llm
    )

    task = Task(
        description=f"""
You are evaluating a Banasthali student's mock interview answers for {company}.

Here are the questions and student's answers:
{questions_and_answers}

Evaluate each answer and give output in EXACTLY this format:

INTERVIEW EVALUATION:

Q1 EVALUATION:
Score: X/10
What was good: (specific positive feedback)
Improve: (specific improvement needed)
Model Answer: (brief correct answer in 2-3 lines)

Q2 EVALUATION:
Score: X/10
What was good: (specific positive feedback)
Improve: (specific improvement needed)
Model Answer: (brief correct answer in 2-3 lines)

(repeat for all answered questions)

FINAL SCORE: X/100
OVERALL FEEDBACK: (2-3 lines about student's overall performance)
FOCUS AREA: (what to study most before {company} interview)

Scoring rules:
- 9-10: Excellent — complete correct answer with examples
- 7-8: Good — mostly correct with minor gaps
- 5-6: Average — partially correct
- 3-4: Below average — major gaps
- 0-2: Incorrect or no answer

Be honest but encouraging. Focus on improvement.
        """,
        expected_output="Detailed evaluation with scores and feedback for each answer.",
        agent=evaluator
    )

    crew = Crew(agents=[evaluator], tasks=[task], process=Process.sequential)
    crew.kickoff()
    evaluation = str(task.output) if task.output else ""

    return {
        "status": "success",
        "company": company,
        "evaluation": evaluation
    }