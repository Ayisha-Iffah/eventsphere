"""
Injects Q&A seed data (questions + answers) for the Messages page.
Run inside the backend container:
  docker exec eventsphere-backend-1 python seed_qa.py
"""
import sys
sys.path.insert(0, "/app")

from app.core.database import SessionLocal
from app.models.models import User, Event, Post, Comment

QA = [
    # (event_title_fragment, author, q_title, q_content, answers)
    (
        "Build for a Better Tomorrow",
        "arjun_dev",
        "Can we use pre-trained ML models in our solution?",
        "We're planning to use a pre-trained image classification model for our HealthTech track submission. "
        "Is that allowed or do we need to build from scratch?",
        [
            ("christa_ts",  "Yes, pre-trained models are absolutely fine! You can use HuggingFace, TensorFlow Hub, etc. "
                            "Just make sure to credit the model in your submission."),
            ("priya_singh", "We used a fine-tuned BERT in last year's hackathon — no issues at all. "
                            "The judges care more about the problem you solve than the model you use."),
        ]
    ),
    (
        "Build for a Better Tomorrow",
        "neha_gupta",
        "Is there a designated design/UX track?",
        "I'm a UX designer and want to participate but I'm worried teams only want developers. "
        "Will there be dedicated design challenges or can I join as a designer?",
        [
            ("christa_ts",  "Every team needs a designer! In fact judges explicitly score on UI/UX quality. "
                            "Sign up and teams will reach out — or post in the team-finding channel on Discord."),
            ("ananya_nair", "Same boat here as a mobile dev. I found my team on the Discord #team-formation channel. "
                            "Designers are in high demand, trust me!"),
        ]
    ),
    (
        "Generative AI with Python",
        "vikram_iyer",
        "Do we need our own OpenAI API key?",
        "The workshop description mentions building RAG pipelines. Will API credits be provided "
        "or should I bring my own OpenAI/Anthropic API key?",
        [
            ("priya_singh", "We will provide temporary API keys for the hands-on labs during the workshop. "
                            "No need to bring your own — just make sure Python 3.10+ and the required packages are installed."),
            ("christa_ts",  "Also worth noting: we'll cover using local models via Ollama as a fallback, "
                            "so even if keys run out you'll have a working setup."),
        ]
    ),
    (
        "Generative AI with Python",
        "ravi_kumar",
        "What is the minimum Python version required?",
        "I'm running Python 3.9. Will the workshop materials be compatible or do I need to upgrade?",
        [
            ("priya_singh", "Please upgrade to Python 3.10 or higher. Some of the async features in LangChain "
                            "and type hint syntax we use require 3.10+. Use pyenv if you need to manage multiple versions."),
        ]
    ),
    (
        "Web3 & Blockchain",
        "neha_gupta",
        "Is any prior blockchain knowledge required?",
        "I'm a frontend developer curious about Web3 but I have zero blockchain experience. "
        "Will I be totally lost or is it beginner-friendly?",
        [
            ("deepak_ms",   "Completely beginner-friendly! We start from first principles — what a blockchain is, "
                            "why it matters, then build up to Solidity. If you know JavaScript, you'll pick up Solidity quickly."),
            ("arjun_dev",   "Same situation as you. I attended last time with zero blockchain knowledge and "
                            "managed to deploy my first smart contract by the end. The pace is well-calibrated."),
        ]
    ),
    (
        "Web3 & Blockchain",
        "ananya_nair",
        "Will the session recording be available after the event?",
        "I might miss part of the session due to timezone differences. "
        "Is a recording made available afterwards?",
        [
            ("deepak_ms",   "Yes! The description mentions recording available for 30 days. "
                            "You'll get the link via email after the session."),
        ]
    ),
    (
        "Cloud & DevOps Bootcamp",
        "arjun_dev",
        "Is the AWS exam voucher included in the ticket price?",
        "The description says exam voucher is included. Does that mean the full AWS Solutions Architect "
        "Associate exam voucher (~$150) is covered or just a discount?",
        [
            ("ravi_kumar",  "Yes, a full exam voucher is included for all participants who attend both days. "
                            "It covers the AWS SAA-C03 exam completely. Make sure you attend Day 2 to qualify."),
        ]
    ),
    (
        "Cloud & DevOps Bootcamp",
        "priya_singh",
        "What is the recommended setup before attending?",
        "Should I install anything before Day 1? I have a Windows laptop — will that cause any issues with the labs?",
        [
            ("ravi_kumar",  "Please install: AWS CLI, Docker Desktop, VS Code, and WSL2 (for Windows users). "
                            "WSL2 is essential for the Kubernetes labs on Windows. We'll share a detailed setup guide 3 days before the event."),
            ("christa_ts",  "WSL2 on Windows works perfectly for these labs. Just make sure you have at least 8GB RAM "
                            "and 20GB free disk space for Docker images."),
        ]
    ),
    (
        "Inter-College App Development",
        "deepak_ms",
        "Can final-year students participate?",
        "I'm in my final year of engineering. Am I still eligible to participate or is there an age/year limit?",
        [
            ("arjun_dev",   "Final-year students are absolutely eligible! The only requirement is enrollment in a "
                            "recognized engineering college at the time of registration. Bring your college ID on the day."),
        ]
    ),
    (
        "Open Source Contribution Sprint",
        "ananya_nair",
        "Do I need to have prior open source experience?",
        "I've never contributed to open source before. Will there be guidance on how to pick an issue "
        "and submit a PR, or is it assumed we already know the workflow?",
        [
            ("vikram_iyer", "No prior experience needed at all! We pair every first-timer with a mentor who walks you "
                            "through fork → clone → branch → PR. We've curated 'good first issue' tickets across all repos."),
            ("ravi_kumar",  "I helped at the last sprint. The mentors are really patient. "
                            "Even if your PR doesn't merge on the day, you'll understand the full contribution workflow."),
        ]
    ),
]

def main():
    db = SessionLocal()
    added_q = 0
    added_a = 0

    for ev_fragment, q_author, q_title, q_content, answers in QA:
        # find event
        event = db.query(Event).filter(Event.title.ilike(f"%{ev_fragment}%")).first()
        if not event:
            print(f"  ⚠  Event not found: {ev_fragment!r}")
            continue

        # find question author
        author = db.query(User).filter(User.username == q_author).first()
        if not author:
            print(f"  ⚠  User not found: {q_author!r}")
            continue

        # skip if question already exists
        existing = db.query(Post).filter(Post.title == q_title, Post.event_id == event.id).first()
        if existing:
            post = existing
        else:
            post = Post(
                title     = q_title,
                content   = q_content,
                post_type = "question",
                upvotes   = 0,
                author_id = author.id,
                event_id  = event.id,
            )
            db.add(post)
            db.flush()
            added_q += 1

        # add answers
        for ans_author_name, ans_content in answers:
            ans_author = db.query(User).filter(User.username == ans_author_name).first()
            if not ans_author:
                continue
            exists = db.query(Comment).filter(
                Comment.post_id   == post.id,
                Comment.author_id == ans_author.id,
                Comment.content   == ans_content,
            ).first()
            if not exists:
                db.add(Comment(
                    content   = ans_content,
                    upvotes   = 0,
                    author_id = ans_author.id,
                    post_id   = post.id,
                ))
                added_a += 1

    db.commit()
    db.close()
    print(f"\n✅  Q&A seed complete — {added_q} questions, {added_a} answers added.")

if __name__ == "__main__":
    main()
