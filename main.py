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

# ============================================
# AUTH SETUP
# ============================================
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

# ============================================
# HELPER FUNCTIONS
# ============================================
def extract_resume_text(pdf_path):
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text()
    return text

def generate_pdf_report(analysis, company, output_path):
    doc = SimpleDocTemplate(output_path, pagesize=A4)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle(
        'Title', parent=styles['Title'],
        fontSize=24, textColor=colors.HexColor('#10b981'), spaceAfter=10,
    )
    heading_style = ParagraphStyle(
        'Heading', parent=styles['Heading2'],
        fontSize=14, textColor=colors.HexColor('#10b981'),
        spaceAfter=8, spaceBefore=16,
    )
    normal_style = ParagraphStyle(
        'Normal', parent=styles['Normal'],
        fontSize=11, textColor=colors.HexColor('#333333'),
        spaceAfter=6, leading=16,
    )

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

    data.append({
        "company": company,
        "scores": scores,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M")
    })

    with open(data_file, "w") as f:
        json.dump(data, f)

# ============================================
# LLM SETUP
# ============================================
my_llm = LLM(
    model="groq/llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.1
)

# ============================================
# BASIC ENDPOINTS
# ============================================
@app.get("/")
def home():
    return {"message": "BVP-AIMS Backend is Live!"}

# ============================================
# AUTH ENDPOINTS
# ============================================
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
    users[user.email] = {
        "name": user.name,
        "email": user.email,
        "password": hashed_password,
        "role": user.role
    }
    save_users(users)

    token = create_token({"email": user.email, "role": user.role, "name": user.name})
    return {
        "status": "success",
        "message": "Registration successful!",
        "token": token,
        "user": {"name": user.name, "email": user.email, "role": user.role}
    }

@app.post("/login")
async def login(user: UserLogin):
    users = load_users()

    if user.email not in users:
        return {"status": "error", "message": "Email not found!"}

    if not pwd_context.verify(user.password, users[user.email]["password"]):
        return {"status": "error", "message": "Wrong password!"}

    user_data = users[user.email]
    token = create_token({"email": user.email, "role": user_data["role"], "name": user_data["name"]})

    return {
        "status": "success",
        "message": "Login successful!",
        "token": token,
        "user": {"name": user_data["name"], "email": user.email, "role": user_data["role"]}
    }

# ============================================
# ANALYZE ENDPOINT
# ============================================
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
You are analyzing a resume for {company} placement at Banasthali Vidyapith.

RESUME:
{resume_text}

Give output in EXACTLY this format. Use exact headings and numbers:

SCORE:
- Technical Skills: 72/100
- Projects: 65/100
- Communication: 70/100
- Overall Readiness: 69/100

STRENGTHS:
- Strength 1 here
- Strength 2 here
- Strength 3 here

SKILL GAPS:
- Gap 1 specific to {company}
- Gap 2 specific to {company}
- Gap 3 specific to {company}

Do not add any extra explanation. Follow this format strictly.
        """,
        expected_output="Score breakdown, strengths, skill gaps in exact format.",
        agent=researcher
    )

    task2 = Task(
        description=f"""
Based on the researcher analysis, suggest 2 specific project improvements
to make this student's profile strong for {company}.

Format:
PROJECT IMPROVEMENTS:
1. (improvement 1 with technical details)
2. (improvement 2 with technical details)

Keep it short and technical. No extra explanation.
        """,
        expected_output="2 project improvements with technical details.",
        agent=coder
    )

    task3 = Task(
        description=f"""
Based on researcher analysis, create a 7-day plan for {company} interview.

Format strictly:
7-DAY PLAN:
Day 1: topic + resource
Day 2: topic + resource
Day 3: topic + resource
Day 4: topic + resource
Day 5: topic + resource
Day 6: topic + resource
Day 7: topic + resource

Keep each day to ONE line only. No extra explanation.
        """,
        expected_output="7-day plan, one line per day.",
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

    # Scores parse karke save karo
    scores_data = {}
    for line in full_analysis.split("\n"):
        if "Technical Skills:" in line and "/100" in line:
            match = re.search(r'(\d+)/100', line)
            if match: scores_data["technical"] = int(match.group(1))
        if "Projects:" in line and "/100" in line:
            match = re.search(r'(\d+)/100', line)
            if match: scores_data["projects"] = int(match.group(1))
        if "Communication:" in line and "/100" in line:
            match = re.search(r'(\d+)/100', line)
            if match: scores_data["communication"] = int(match.group(1))
        if "Overall Readiness:" in line and "/100" in line:
            match = re.search(r'(\d+)/100', line)
            if match: scores_data["overall"] = int(match.group(1))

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
        return FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename=f"BVP_AIMS_{company}_Report.pdf"
        )
    return {"error": "Report not found"}

# ============================================
# MOCK INTERVIEW ENDPOINT
# ============================================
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
Generate 10 real technical interview questions for {company} India for a fresher CSE student.

Format strictly:
Q1: (question)
Q2: (question)
Q3: (question)
Q4: (question)
Q5: (question)
Q6: (question)
Q7: (question)
Q8: (question)
Q9: (question)
Q10: (question)

Only questions, no answers. One line per question.
        """,
        expected_output="10 interview questions in Q1-Q10 format.",
        agent=interviewer
    )

    crew = Crew(
        agents=[interviewer],
        tasks=[task],
        process=Process.sequential
    )

    crew.kickoff()

    questions_output = str(task.output) if task.output else ""

    return {
        "status": "success",
        "company": company,
        "questions": questions_output
    }

# ============================================
# TPO DASHBOARD ENDPOINT
# ============================================
@app.get("/tpo-data")
def get_tpo_data():
    data_file = "tpo_data.json"
    if os.path.exists(data_file):
        with open(data_file, "r") as f:
            data = json.load(f)
        return {"status": "success", "data": data}
    return {"status": "success", "data": []}

# ============================================
# INTERNSHIP MATCHER ENDPOINT
# ============================================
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

From these common Banasthali internship companies:
TCS, Infosys, Wipro, HCL, Tech Mahindra, C-DAC, NIC, DRDO, ISRO, BSNL,
Accenture, Cognizant, Capgemini, L&T Infotech, Mphasis, Hexaware,
NIIT Technologies, Mastek, Cyient, Persistent Systems, Birlasoft,
Zensar, Sonata Software, Tata Elxsi, KPIT, Quick Heal, Nucleus Software,
Oracle, IBM, SAP, Microsoft, Amazon, Google, Deloitte, PwC, EY, KPMG,
Bajaj Finserv, HDFC Bank, ICICI Bank, Paytm, Jio, Airtel, NTPC, BHEL,
Mahindra, Hero MotoCorp

Give TOP 3 best matching companies for this student based on their skills and location preference.

Format strictly:
MATCH 1:
Company: (name)
Why: (one line reason based on student skills)
Location: (city where they usually hire)
Timing: (usually which months they come to Banasthali)

MATCH 2:
Company: (name)
Why: (one line reason based on student skills)
Location: (city where they usually hire)
Timing: (usually which months they come to Banasthali)

MATCH 3:
Company: (name)
Why: (one line reason based on student skills)
Location: (city where they usually hire)
Timing: (usually which months they come to Banasthali)

No extra explanation. Follow format strictly.
        """,
        expected_output="Top 3 company matches with reason, location, timing.",
        agent=matcher
    )

    crew = Crew(
        agents=[matcher],
        tasks=[task],
        process=Process.sequential
    )

    crew.kickoff()

    output = str(task.output) if task.output else ""

    return {
        "status": "success",
        "location": location,
        "matches": output
    }