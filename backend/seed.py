"""
Run inside the backend container:
  docker exec openstack-backend-1 python seed.py
"""
import sys, os
sys.path.insert(0, "/app")

from datetime import datetime, timedelta, timezone
import bcrypt as _bcrypt
from app.core.database import SessionLocal, engine, Base
from app.models.models import (
    User, Event, Tag, Registration, Team, TeamMember,
    Certificate, Post, Comment, SavedEvent
)

def hash_password(password: str) -> str:
    return _bcrypt.hashpw(password.encode(), _bcrypt.gensalt()).decode()

# ── helpers ─────────────────────────────────────────────────────
def dt(days_from_now: int, hour: int = 10) -> datetime:
    base = datetime.now(timezone.utc) + timedelta(days=days_from_now)
    return base.replace(hour=hour, minute=0, second=0, microsecond=0)

def past(days_ago: int, hour: int = 10) -> datetime:
    return dt(-days_ago, hour)

def main():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # ── 1. Tags ─────────────────────────────────────────────────
    tag_names = [
        "Python", "Machine Learning", "AI", "Web Development",
        "React", "FastAPI", "Java", "Cloud", "DevOps", "Open Source",
        "Hackathon", "Networking", "Data Science", "Cybersecurity",
        "Mobile", "Blockchain", "UI/UX", "GenAI", "NLP", "Community",
        "JavaScript", "Flutter", "Firebase", "AWS",
    ]
    tags = {}
    for name in tag_names:
        existing = db.query(Tag).filter(Tag.name == name).first()
        if not existing:
            t = Tag(name=name)
            db.add(t)
            db.flush()
            tags[name] = t
        else:
            tags[name] = existing
    db.commit()

    # ── 2. Users ─────────────────────────────────────────────────
    users_data = [
        dict(username="christa_ts",   email="christa@eventsphere.io",  bio="Event organizer & ML enthusiast",
             location="Bangalore, KA", skills=["Python","ML","FastAPI"], interests=["AI","Hackathons","Cloud"]),
        dict(username="arjun_dev",    email="arjun@eventsphere.io",    bio="Full-stack developer, React lover",
             location="Hyderabad, TS", skills=["React","Node.js","TypeScript"], interests=["Web Dev","Open Source"]),
        dict(username="priya_singh",  email="priya@eventsphere.io",    bio="Data scientist & speaker",
             location="Mumbai, MH",    skills=["Python","Data Science","NLP"], interests=["AI","GenAI","Community"]),
        dict(username="ravi_kumar",   email="ravi@eventsphere.io",     bio="Cloud architect @ AWS",
             location="Chennai, TN",   skills=["Cloud","DevOps","AWS"], interests=["Cloud","Networking"]),
        dict(username="neha_gupta",   email="neha@eventsphere.io",     bio="UX designer & community builder",
             location="Pune, MH",      skills=["UI/UX","Figma","CSS"], interests=["Community","UI/UX","Networking"]),
        dict(username="vikram_iyer",  email="vikram@eventsphere.io",   bio="Cybersecurity researcher",
             location="Bangalore, KA", skills=["Cybersecurity","Python","Linux"], interests=["Cybersecurity","Open Source"]),
        dict(username="ananya_nair",  email="ananya@eventsphere.io",   bio="Mobile dev & hackathon finalist",
             location="Kochi, KL",     skills=["Flutter","Dart","Firebase"], interests=["Mobile","Hackathons"]),
        dict(username="deepak_ms",    email="deepak@eventsphere.io",   bio="Blockchain & Web3 builder",
             location="Delhi, DL",     skills=["Blockchain","Solidity","Web3"], interests=["Blockchain","Community"]),
    ]
    users = {}
    for ud in users_data:
        existing = db.query(User).filter(User.username == ud["username"]).first()
        if not existing:
            u = User(
                username        = ud["username"],
                email           = ud["email"],
                hashed_password = hash_password("Password@123"),
                bio             = ud["bio"],
                location        = ud["location"],
                skills          = ud["skills"],
                interests       = ud["interests"],
                is_active       = True,
            )
            db.add(u)
            db.flush()
            users[ud["username"]] = u
        else:
            users[ud["username"]] = existing
    db.commit()

    # ── 3. Events ────────────────────────────────────────────────
    events_data = [
        dict(
            title="Build for a Better Tomorrow Hackathon 2026",
            description=(
                "Join 500+ developers, designers and data scientists for a 48-hour hackathon "
                "focused on building solutions for sustainability, healthcare and education. "
                "Top teams win cash prizes, internship opportunities and mentorship from industry leaders.\n\n"
                "Tracks:\n• GreenTech — climate & environment\n• HealthTech — accessible healthcare\n"
                "• EduTech — quality education for all\n\nMentors from Google, Microsoft, Flipkart and more!"
            ),
            short_description="48-hour hackathon with 500+ participants. Build solutions for sustainability, healthcare & education.",
            event_type="hackathon",
            date_start=dt(12, 9), date_end=dt(14, 18),
            location="BLR02, Bangalore", venue="NIMHANS Convention Centre",
            max_capacity=500, current_registrations=120,
            is_featured=True, status="published",
            registration_deadline=dt(10),
            is_team_event=True, team_size_limit=4,
            organizer="christa_ts",
            tag_names=["Hackathon","Python","AI","Machine Learning","Web Development"],
        ),
        dict(
            title="Generative AI with Python — Hands-on Workshop",
            description=(
                "A practical workshop covering:\n"
                "• LLM fundamentals — GPT, Claude, Gemini\n"
                "• Prompt engineering & few-shot learning\n"
                "• Building RAG (Retrieval-Augmented Generation) pipelines\n"
                "• LangChain & LlamaIndex hands-on labs\n"
                "• Deploying AI apps with FastAPI\n\n"
                "Prerequisites: Basic Python knowledge. Laptop required."
            ),
            short_description="Hands-on Python workshop on LLMs, prompt engineering and RAG pipelines.",
            event_type="workshop",
            date_start=dt(8, 10), date_end=dt(8, 13),
            location="BLR04, Bangalore", venue="Koramangala Tech Hub",
            max_capacity=80, current_registrations=68,
            is_featured=True, status="published",
            registration_deadline=dt(6),
            is_team_event=False,
            organizer="priya_singh",
            tag_names=["Python","AI","GenAI","Machine Learning","NLP"],
        ),
        dict(
            title="Tech Community Meetup — November Edition",
            description=(
                "Monthly meetup for Bangalore's tech community! This month's agenda:\n"
                "• Lightning talks (5 min each) — open to anyone\n"
                "• Panel: \"Is AI replacing developers?\"\n"
                "• Networking dinner\n\n"
                "Free entry. Food & drinks provided. All skill levels welcome."
            ),
            short_description="Monthly Bangalore tech meetup — talks, panel discussion and networking dinner.",
            event_type="meetup",
            date_start=dt(15, 18), date_end=dt(15, 21),
            location="Cafeteria, BLR02", venue="Indiranagar Social",
            max_capacity=150, current_registrations=42,
            is_featured=False, status="published",
            registration_deadline=dt(14),
            is_team_event=False,
            organizer="neha_gupta",
            tag_names=["Networking","Community","AI","Open Source"],
        ),
        dict(
            title="Cloud & DevOps Bootcamp — AWS Certified",
            description=(
                "Intensive 2-day bootcamp covering:\n"
                "• AWS Core Services (EC2, S3, RDS, Lambda)\n"
                "• Docker & Kubernetes fundamentals\n"
                "• CI/CD pipelines with GitHub Actions\n"
                "• Infrastructure as Code with Terraform\n"
                "• Preparing for AWS Solutions Architect Associate exam\n\n"
                "Includes hands-on labs, study material and exam voucher."
            ),
            short_description="2-day AWS + DevOps bootcamp with hands-on labs and exam prep.",
            event_type="workshop",
            date_start=dt(20, 9), date_end=dt(21, 17),
            location="Chennai, TN", venue="IIT Madras Research Park",
            max_capacity=60, current_registrations=55,
            is_featured=True, status="published",
            registration_deadline=dt(18),
            is_team_event=False,
            organizer="ravi_kumar",
            tag_names=["Cloud","DevOps","AWS"],
        ),
        dict(
            title="Inter-College App Development Challenge",
            description=(
                "Annual app development competition open to all engineering college students.\n\n"
                "Problem Statements:\n"
                "• Smart Campus — IoT & mobile app\n"
                "• Accessible India — apps for differently-abled\n"
                "• FinTech for Rural — financial inclusion\n\n"
                "Prizes: ₹1,00,000 total prize pool\n"
                "Open to teams of 2–4 from any recognized college."
            ),
            short_description="College app dev competition — ₹1L prize pool, 3 tracks, open to all engineering students.",
            event_type="college_event",
            date_start=dt(25, 9), date_end=dt(26, 18),
            location="Hyderabad, TS", venue="IIIT Hyderabad",
            max_capacity=200, current_registrations=87,
            is_featured=False, status="published",
            registration_deadline=dt(22),
            is_team_event=True, team_size_limit=4,
            organizer="arjun_dev",
            tag_names=["Mobile","Web Development","React","Java"],
        ),
        dict(
            title="Open Source Contribution Sprint",
            description=(
                "A community sprint to contribute to popular open-source projects.\n\n"
                "How it works:\n"
                "• Pick an issue from our curated list across 20+ repos\n"
                "• Pair up with a mentor\n"
                "• Submit your PR by end of day\n"
                "• Get a swag kit for your first merged PR!\n\n"
                "Featured repos: FastAPI, React, scikit-learn, Kubernetes, Pandas"
            ),
            short_description="Community sprint to contribute to 20+ open source repos with mentor support.",
            event_type="community",
            date_start=dt(18, 10), date_end=dt(18, 17),
            location="Pune, MH", venue="Microsoft Reactor Pune",
            max_capacity=100, current_registrations=34,
            is_featured=False, status="published",
            registration_deadline=dt(17),
            is_team_event=False,
            organizer="vikram_iyer",
            tag_names=["Open Source","Python","Web Development","Community"],
        ),
        dict(
            title="Mobile App Design Sprint — Flutter Edition",
            description=(
                "Learn to design and build production-quality Flutter apps in one day.\n\n"
                "Agenda:\n"
                "9:00 AM — Flutter widget deep dive\n"
                "11:00 AM — State management (Bloc vs Riverpod)\n"
                "1:00 PM — Lunch break\n"
                "2:00 PM — Firebase integration\n"
                "4:00 PM — App showcase & feedback\n\n"
                "Bring your laptop. Flutter & Android Studio pre-installed required."
            ),
            short_description="Full-day Flutter workshop — from widgets to Firebase-integrated production apps.",
            event_type="workshop",
            date_start=dt(30, 9), date_end=dt(30, 17),
            location="Kochi, KL", venue="Infopark Kochi",
            max_capacity=50, current_registrations=28,
            is_featured=False, status="published",
            registration_deadline=dt(28),
            is_team_event=False,
            organizer="ananya_nair",
            tag_names=["Mobile","Flutter","Firebase"],
        ),
        dict(
            title="Web3 & Blockchain for Builders",
            description=(
                "Online workshop covering:\n"
                "• Blockchain fundamentals — consensus, smart contracts\n"
                "• Solidity development crash course\n"
                "• Building a DeFi app on Ethereum testnet\n"
                "• NFT marketplace walkthrough\n"
                "• Career paths in Web3\n\n"
                "Fully online. Recording available for 30 days."
            ),
            short_description="Online blockchain workshop — Solidity, DeFi apps and NFT marketplace on Ethereum.",
            event_type="online",
            date_start=dt(10, 19), date_end=dt(10, 22),
            location="Online", venue="Zoom + Discord",
            max_capacity=300, current_registrations=156,
            is_featured=True, status="published",
            registration_deadline=dt(9),
            is_team_event=False,
            organizer="deepak_ms",
            tag_names=["Blockchain","Web Development","Community"],
        ),
        dict(
            title="Data Science Career Bootcamp",
            description=(
                "3-day intensive for anyone looking to break into data science.\n\n"
                "Day 1: Python for Data Science (NumPy, Pandas, Matplotlib)\n"
                "Day 2: Machine Learning (scikit-learn, model evaluation)\n"
                "Day 3: Real-world project + resume & portfolio review\n\n"
                "Includes 1-on-1 career coaching session."
            ),
            short_description="3-day data science bootcamp from Python basics to ML models + career coaching.",
            event_type="workshop",
            date_start=dt(35, 9), date_end=dt(37, 17),
            location="Mumbai, MH", venue="NSEIT Mumbai",
            max_capacity=40, current_registrations=38,
            is_featured=False, status="published",
            registration_deadline=dt(33),
            is_team_event=False,
            organizer="priya_singh",
            tag_names=["Data Science","Python","Machine Learning","AI"],
        ),
        dict(
            title="Cybersecurity CTF Challenge 2026",
            description=(
                "Capture The Flag competition for security enthusiasts!\n\n"
                "Categories:\n"
                "• Web Exploitation\n"
                "• Reverse Engineering\n"
                "• Cryptography\n"
                "• Forensics\n"
                "• OSINT\n\n"
                "Beginners welcome! Separate leaderboards for beginner & advanced tracks.\n"
                "Top 3 teams win cash prizes + internship referrals."
            ),
            short_description="CTF competition — web exploitation, crypto, forensics & OSINT. Beginner & advanced tracks.",
            event_type="hackathon",
            date_start=dt(40, 10), date_end=dt(40, 22),
            location="Online", venue="CTFd platform",
            max_capacity=400, current_registrations=73,
            is_featured=False, status="published",
            registration_deadline=dt(38),
            is_team_event=True, team_size_limit=3,
            organizer="vikram_iyer",
            tag_names=["Cybersecurity","Python","Hackathon"],
        ),
        dict(
            title="Women in Tech Bangalore Meetup",
            description=(
                "A safe and inclusive space for women in technology to connect, share stories and grow together.\n\n"
                "This month's theme: Breaking into Leadership\n\n"
                "Speakers:\n"
                "• Roopa Sharma — VP Engineering, Swiggy\n"
                "• Kavitha Raj — CTO, a16z-backed startup\n\n"
                "Open to all genders. Allies welcome."
            ),
            short_description="Inclusive meetup for women in tech — leadership talks, networking and mentorship.",
            event_type="meetup",
            date_start=dt(22, 17), date_end=dt(22, 20),
            location="Bangalore, KA", venue="WeWork Residency Road",
            max_capacity=80, current_registrations=62,
            is_featured=False, status="published",
            registration_deadline=dt(21),
            is_team_event=False,
            organizer="neha_gupta",
            tag_names=["Community","Networking","UI/UX"],
        ),
        dict(
            title="React & Next.js Advanced Patterns Workshop",
            description=(
                "Deep-dive into advanced React and Next.js patterns:\n\n"
                "• Server Components vs Client Components\n"
                "• Streaming & Suspense\n"
                "• Advanced state management with Zustand & Jotai\n"
                "• Testing strategies (Vitest, Playwright)\n"
                "• Performance profiling & optimisation\n\n"
                "Prerequisites: 1+ year React experience."
            ),
            short_description="Advanced React & Next.js — Server Components, Suspense, state management and testing.",
            event_type="workshop",
            date_start=dt(45, 10), date_end=dt(45, 14),
            location="Online", venue="Google Meet",
            max_capacity=120, current_registrations=45,
            is_featured=False, status="published",
            registration_deadline=dt(43),
            is_team_event=False,
            organizer="arjun_dev",
            tag_names=["React","Web Development","JavaScript"],
        ),
    ]

    created_events = []
    for ed in events_data:
        existing = db.query(Event).filter(Event.title == ed["title"]).first()
        if existing:
            created_events.append(existing)
            continue
        organizer = users[ed.pop("organizer")]
        ev_tags   = [tags[t] for t in ed.pop("tag_names") if t in tags]
        e = Event(organizer_id=organizer.id, **ed)
        e.tags = ev_tags
        db.add(e)
        db.flush()
        created_events.append(e)
    db.commit()

    # ── 4. Registrations ────────────────────────────────────────
    reg_map = [
        # (username, event_index, status)
        ("arjun_dev",   0, "registered"),
        ("priya_singh", 0, "registered"),
        ("ravi_kumar",  0, "waitlisted"),
        ("neha_gupta",  0, "registered"),
        ("christa_ts",  1, "registered"),
        ("arjun_dev",   1, "registered"),
        ("vikram_iyer", 1, "waitlisted"),
        ("ravi_kumar",  2, "registered"),
        ("ananya_nair", 2, "registered"),
        ("priya_singh", 2, "registered"),
        ("christa_ts",  3, "registered"),
        ("deepak_ms",   3, "registered"),
        ("arjun_dev",   4, "registered"),
        ("ananya_nair", 4, "registered"),
        ("ravi_kumar",  5, "registered"),
        ("vikram_iyer", 5, "registered"),
        ("christa_ts",  7, "registered"),
        ("priya_singh", 7, "registered"),
        ("neha_gupta",  7, "registered"),
        ("arjun_dev",   7, "waitlisted"),
    ]
    import uuid as _uuid
    for uname, ev_idx, status in reg_map:
        if ev_idx >= len(created_events): continue
        ev = created_events[ev_idx]
        u  = users[uname]
        exists = db.query(Registration).filter(
            Registration.user_id == u.id,
            Registration.event_id == ev.id
        ).first()
        if not exists:
            r = Registration(user_id=u.id, event_id=ev.id, status=status,
                             qr_code=str(_uuid.uuid4()))
            db.add(r)
    db.commit()

    # ── 5. Posts (community discussions) ────────────────────────
    posts_data = [
        dict(author="arjun_dev",   event_idx=0,
             title="Tips for preparing for the hackathon",
             content="Hey everyone! Excited for Build for Better Tomorrow 2026. A few tips:\n\n"
                     "1. Come with a problem already in mind\n2. Divide roles early — dev/design/pitch\n"
                     "3. Ship an MVP by hour 24, spend hour 25-48 on polish\nGood luck all!",
             post_type="discussion", upvotes=34),
        dict(author="priya_singh", event_idx=1,
             title="Pre-workshop resources for GenAI with Python",
             content="Sharing some resources to get the most out of the upcoming workshop:\n\n"
                     "• LangChain docs: https://docs.langchain.com\n"
                     "• Andrew Ng's Prompt Engineering course (free on Coursera)\n"
                     "• Install: `pip install langchain openai chromadb`\n\nSee you there!",
             post_type="update", upvotes=58),
        dict(author="ravi_kumar",  event_idx=3,
             title="AWS free tier tips before the bootcamp",
             content="Before the Cloud bootcamp, sign up for AWS free tier and create:\n"
                     "• An EC2 t2.micro instance\n• An S3 bucket\n• An RDS free-tier DB\n\n"
                     "This way we'll skip the account setup during the session and go straight to labs.",
             post_type="update", upvotes=22),
        dict(author="neha_gupta",  event_idx=2,
             title="Topic suggestions for the meetup panel",
             content="The panel is titled 'Is AI replacing developers?' — what angles do you want explored?\n\n"
                     "My suggestions:\n• AI-assisted coding (GitHub Copilot, Cursor)\n"
                     "• Which roles are most at risk\n• How to future-proof your career",
             post_type="question", upvotes=15),
        dict(author="deepak_ms",   event_idx=7,
             title="Blockchain workshop pre-read list",
             content="To get the most out of the Web3 workshop:\n\n"
                     "1. Read the Ethereum whitepaper summary on ethereum.org\n"
                     "2. Install MetaMask and get some Goerli testnet ETH\n"
                     "3. Try Remix IDE — write your first 'Hello World' smart contract\n\n"
                     "Questions? Drop them here!",
             post_type="update", upvotes=41),
        dict(author="vikram_iyer", event_idx=None,
             title="How to get started in Cybersecurity in 2026",
             content="A lot of people ask me where to start with cybersecurity. Here's my honest roadmap:\n\n"
                     "1. Linux fundamentals (HTB, TryHackMe)\n2. Networking (CompTIA Network+)\n"
                     "3. Python scripting\n4. CTF competitions\n5. Specialize (web, cloud, forensics, malware)\n\n"
                     "The CTF Challenge next month is perfect for step 4!",
             post_type="showcase", upvotes=77),
        dict(author="christa_ts",  event_idx=None,
             title="EventSphere is live — share your feedback!",
             content="Hi everyone! EventSphere is officially live 🎉\n\n"
                     "We'd love your feedback on:\n• Event discovery experience\n"
                     "• Team formation for hackathons\n• AI-powered recommendations\n\n"
                     "Post below or DM me directly. Building in public!",
             post_type="discussion", upvotes=93),
    ]
    created_posts = []
    for pd in posts_data:
        author  = users[pd["author"]]
        ev_idx  = pd.get("event_idx")
        ev_id   = created_events[ev_idx].id if ev_idx is not None and ev_idx < len(created_events) else None
        exists  = db.query(Post).filter(Post.title == pd["title"]).first()
        if exists:
            created_posts.append(exists)
            continue
        p = Post(
            title     = pd["title"],
            content   = pd["content"],
            post_type = pd["post_type"],
            upvotes   = pd["upvotes"],
            author_id = author.id,
            event_id  = ev_id,
        )
        db.add(p)
        db.flush()
        created_posts.append(p)
    db.commit()

    # ── 6. Comments ─────────────────────────────────────────────
    comments_data = [
        (0, "priya_singh", "Great tips! I'd add: bring chargers and a power strip 😄 Also, pre-install Docker!"),
        (0, "ravi_kumar",  "Solid advice. The 24-hour MVP rule is gold — teams that over-engineer always run out of time."),
        (1, "christa_ts",  "Thanks for the resources Priya! Already halfway through the Coursera course. Very helpful."),
        (1, "arjun_dev",   "Bookmarked! Do we need to bring our own OpenAI API key or will credits be provided?"),
        (2, "arjun_dev",   "Done! Also created a basic VPC. Really helps to have the infra ready before the bootcamp."),
        (3, "arjun_dev",   "Definitely want the 'future-proof your career' angle. Also — are there AI tools for designers?"),
        (5, "neha_gupta",  "This is exactly the roadmap I needed. Starting TryHackMe this weekend!"),
        (5, "ananya_nair", "Would you recommend OSCP or CEH for someone coming from a dev background?"),
        (6, "arjun_dev",   "The AI search feature is amazing! Found 3 relevant events in seconds."),
        (6, "priya_singh", "Registered for the GenAI workshop through EventSphere — seamless UX!"),
    ]
    for post_idx, uname, content in comments_data:
        if post_idx >= len(created_posts): continue
        p = created_posts[post_idx]
        u = users[uname]
        exists = db.query(Comment).filter(
            Comment.post_id == p.id, Comment.author_id == u.id, Comment.content == content
        ).first()
        if not exists:
            c = Comment(content=content, upvotes=0, author_id=u.id, post_id=p.id)
            db.add(c)
    db.commit()

    # ── 7. Teams (hackathon) ─────────────────────────────────────
    hack_event = created_events[0]
    teams_data = [
        dict(name="ByteBuilders", description="Building a GreenTech solution for carbon footprint tracking",
             creator="arjun_dev", members=["arjun_dev","priya_singh"]),
        dict(name="HealthFirst",  description="AI-powered rural health diagnostic tool",
             creator="neha_gupta", members=["neha_gupta","ananya_nair"]),
    ]
    for td in teams_data:
        exists = db.query(Team).filter(Team.name == td["name"], Team.event_id == hack_event.id).first()
        if not exists:
            creator = users[td["creator"]]
            team = Team(name=td["name"], description=td["description"],
                        event_id=hack_event.id, created_by=creator.id, max_size=4)
            db.add(team)
            db.flush()
            for i, uname in enumerate(td["members"]):
                u  = users[uname]
                tm = TeamMember(team_id=team.id, user_id=u.id, role="leader" if i == 0 else "member")
                db.add(tm)
    db.commit()

    # ── 8. Saved events ─────────────────────────────────────────
    saves = [
        ("christa_ts",  1), ("christa_ts",  7),
        ("arjun_dev",   3), ("arjun_dev",   4),
        ("priya_singh", 0), ("priya_singh", 8),
        ("ravi_kumar",  0), ("neha_gupta",  10),
    ]
    for uname, ev_idx in saves:
        if ev_idx >= len(created_events): continue
        u  = users[uname]
        ev = created_events[ev_idx]
        exists = db.query(SavedEvent).filter(SavedEvent.user_id == u.id, SavedEvent.event_id == ev.id).first()
        if not exists:
            db.add(SavedEvent(user_id=u.id, event_id=ev.id))
    db.commit()

    db.close()
    print("\n✅  Seed complete!")
    print(f"   Users  : {len(users_data)}")
    print(f"   Tags   : {len(tag_names)}")
    print(f"   Events : {len(events_data)}")
    print(f"   Posts  : {len(posts_data)}")
    print(f"   Registrations added")
    print(f"   Teams & comments added")
    print("\n   Login credentials for all users: Password@123")
    print("   e.g.  username=christa_ts  password=Password@123")

if __name__ == "__main__":
    main()
