# =============================================================================
# database/init_migration.py
# Safely updates the schema for local development and Render production.
# =============================================================================

import logging
from sqlalchemy import text
from app.database.db import engine

logger = logging.getLogger(__name__)

def run_migrations():
    logger.info("Starting database migrations...")
    
    with engine.begin() as conn:
        # 1. Add new columns to the users table
        logger.info("Checking users table columns...")
        user_columns = [
            ("username", "VARCHAR(30)"),
            ("headline", "VARCHAR"),
            ("bio", "VARCHAR(1000)"),
            ("cover_banner", "VARCHAR"),
            ("phone", "VARCHAR"),
            ("date_of_birth", "DATE"),
            ("gender", "VARCHAR"),
            ("location", "VARCHAR"),
            ("website", "VARCHAR"),
            ("current_position", "VARCHAR"),
            ("company", "VARCHAR"),
            ("industry", "VARCHAR"),
            ("experience_level", "VARCHAR"),
            ("employment_status", "VARCHAR"),
            ("github_link", "VARCHAR"),
            ("linkedin_link", "VARCHAR"),
            ("twitter_link", "VARCHAR"),
            ("portfolio_link", "VARCHAR")
        ]
        
        for col_name, col_type in user_columns:
            # PostgreSQL ADD COLUMN IF NOT EXISTS
            conn.execute(text(f"ALTER TABLE users ADD COLUMN IF NOT EXISTS {col_name} {col_type};"))
            
        logger.info("Users table columns verified/updated.")
        
        # 2. Add username unique index (ignoring NULLs)
        # In Postgres, UNIQUE constraint permits multiple NULL values, but a partial index is extra safe.
        conn.execute(text(
            "CREATE UNIQUE INDEX IF NOT EXISTS uq_users_username ON users (username) WHERE username IS NOT NULL;"
        ))
        logger.info("Username uniqueness index verified.")
        
        # 3. Create skills table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS skills (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                name VARCHAR NOT NULL,
                CONSTRAINT uq_user_skill UNIQUE (user_id, name)
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_skills_name ON skills (name);"))
        logger.info("Skills table verified.")
        
        # 4. Create education table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS education (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                degree VARCHAR NOT NULL,
                school_or_college VARCHAR NOT NULL,
                university VARCHAR,
                start_date DATE NOT NULL,
                end_date DATE,
                grade VARCHAR,
                description TEXT
            );
        """))
        logger.info("Education table verified.")
        
        # 5. Create experience table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS experience (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                company VARCHAR NOT NULL,
                position VARCHAR NOT NULL,
                start_date DATE NOT NULL,
                end_date DATE,
                currently_working BOOLEAN DEFAULT FALSE,
                description TEXT
            );
        """))
        logger.info("Experience table verified.")
        
        # 6. Create projects table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS projects (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR NOT NULL,
                description TEXT NOT NULL,
                technologies VARCHAR,
                github_url VARCHAR,
                live_url VARCHAR,
                start_date DATE,
                end_date DATE
            );
        """))
        logger.info("Projects table verified.")
        
        # 7. Create certifications table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS certifications (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                name VARCHAR NOT NULL,
                organization VARCHAR NOT NULL,
                issue_date DATE NOT NULL,
                expiry_date DATE,
                credential_url VARCHAR
            );
        """))
        logger.info("Certifications table verified.")
        
        # 8. Create follows table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS follows (
                follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                following_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                PRIMARY KEY (follower_id, following_id)
            );
        """))
        conn.execute(text("ALTER TABLE follows ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW();"))
        logger.info("Follows table verified.")

        # 9. Create posts table
        conn.execute(text("""
          CREATE TABLE IF NOT EXISTS posts (
             id SERIAL PRIMARY KEY,
             user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
             content TEXT NOT NULL,
             image_url VARCHAR,
             category VARCHAR(50),
             created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
             updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))

        # Add category/title columns if the table already exists
        conn.execute(text(
         "ALTER TABLE posts ADD COLUMN IF NOT EXISTS category VARCHAR(50);"
        ))
        conn.execute(text(
         "ALTER TABLE posts ADD COLUMN IF NOT EXISTS title VARCHAR(255);"
        ))

        conn.execute(text(
         "CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts (user_id);"
        ))

        logger.info("Posts table verified.")

        # 10. Create post_likes table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS post_likes (
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                PRIMARY KEY (user_id, post_id)
            );
        """))
        logger.info("Post likes table verified.")

        # 11. Create post_comments table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS post_comments (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
                content TEXT NOT NULL,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_comments_post_id ON post_comments (post_id);"))
        logger.info("Post comments table verified.")

        # 12. Create chat_messages table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS chat_messages (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                message TEXT NOT NULL,
                response TEXT NOT NULL,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages (user_id);"))
        logger.info("Chat messages table verified.")

        # 13. Create connection_requests table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS connection_requests (
                id SERIAL PRIMARY KEY,
                sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                CONSTRAINT uq_sender_receiver_req UNIQUE (sender_id, receiver_id)
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_connection_requests_sender ON connection_requests (sender_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_connection_requests_receiver ON connection_requests (receiver_id);"))
        logger.info("Connection requests table verified.")

        # 14. Alter users table to add last_active and is_online columns
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW();"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT FALSE NOT NULL;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_profile_completed BOOLEAN DEFAULT FALSE NOT NULL;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user' NOT NULL;"))
        logger.info("User last_active, is_online, and is_profile_completed columns verified.")
        
        

        # 14b. Alter users table to add password reset columns
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMP WITHOUT TIME ZONE;"))
        logger.info("User reset_token and reset_token_expires_at columns verified.")

        # 14c. Alter users table to add subscription/premium columns
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_tier VARCHAR;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS commercial_use_limit INTEGER DEFAULT 10;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS trial_end_date TIMESTAMP WITHOUT TIME ZONE;"))
        logger.info("User subscription/premium columns verified.")

        # 14d. Alter users table to add visibility & profile tool columns
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_strength_score INTEGER DEFAULT 0;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_work BOOLEAN DEFAULT FALSE;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS hiring BOOLEAN DEFAULT FALSE;"))
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS custom_url_slug VARCHAR;"))
        conn.execute(text(
            "CREATE UNIQUE INDEX IF NOT EXISTS uq_users_custom_url_slug ON users (custom_url_slug) WHERE custom_url_slug IS NOT NULL;"
        ))
        logger.info("User visibility/profile-tool columns verified.")

        # 15. Create messaging tables
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS conversations (
                id SERIAL PRIMARY KEY,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS conversation_participants (
                id SERIAL PRIMARY KEY,
                conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                CONSTRAINT uq_conversation_user UNIQUE (conversation_id, user_id)
            );
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
                sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                content TEXT NOT NULL,
                is_read BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_conversation_participants_conv ON conversation_participants (conversation_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_conversation_participants_user ON conversation_participants (user_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages (conversation_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages (sender_id);"))
        logger.info("Messaging tables verified.")

        # 16. Create notifications table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS notifications (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                type VARCHAR(50) NOT NULL,
                reference_id INTEGER,
                content VARCHAR(255) NOT NULL,
                is_read BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (user_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications (is_read);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications (created_at);"))
        logger.info("Notifications table verified.")

        # 17. Create jobs table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS jobs (
                id SERIAL PRIMARY KEY,
                posted_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR NOT NULL,
                company_name VARCHAR NOT NULL,
                location VARCHAR,
                job_type VARCHAR(30) NOT NULL,
                description TEXT NOT NULL,
                requirements TEXT,
                salary_range VARCHAR,
                apply_url VARCHAR,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_jobs_posted_by ON jobs (posted_by);"))
        logger.info("Jobs table verified.")

        # 18. Create job_applications table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS job_applications (
                id SERIAL PRIMARY KEY,
                job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                CONSTRAINT uq_job_applicant UNIQUE (job_id, user_id)
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_job_applications_job_id ON job_applications (job_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_job_applications_user_id ON job_applications (user_id);"))
        logger.info("Job applications table verified.")

        # 19. Create user_blocks table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS user_blocks (
                id SERIAL PRIMARY KEY,
                blocker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                blocked_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                CONSTRAINT uq_blocker_blocked UNIQUE (blocker_id, blocked_id)
            );
        """))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_user_blocks_blocker ON user_blocks (blocker_id);"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS idx_user_blocks_blocked ON user_blocks (blocked_id);"))
        logger.info("User blocks table verified.")
        
        # ------------------------------------------------------------------
        # 20. Create ad_impressions table
        # ------------------------------------------------------------------
        logger.info("Checking ad_impressions table...")

        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS ad_impressions (
              id SERIAL PRIMARY KEY,
              user_id INTEGER NOT NULL
                REFERENCES users(id)
                ON DELETE CASCADE,

             ad_id INTEGER NOT NULL
                REFERENCES ads(id)
                ON DELETE CASCADE,

             shown_at TIMESTAMP WITHOUT TIME ZONE
                DEFAULT NOW()
            );
        """))

        conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_ad_impressions_user
            ON ad_impressions(user_id);
        """))

        conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_ad_impressions_ad
            ON ad_impressions(ad_id);
        """))

        logger.info("Ad impressions table verified.")
        
        # --------------------------------------------------------
        # Create advertisement_subscriptions table
        # --------------------------------------------------------
        logger.info("Checking advertisement_subscriptions table...")

        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS advertisement_subscriptions (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL
                REFERENCES users(id)
                ON DELETE CASCADE,
                plan_name VARCHAR NOT NULL,
                status VARCHAR NOT NULL DEFAULT 'inactive',
                start_date TIMESTAMP WITHOUT TIME ZONE,
                end_date TIMESTAMP WITHOUT TIME ZONE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            );
        """))

        conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_advertisement_subscriptions_user
            ON advertisement_subscriptions(user_id);
        """))

        logger.info("Advertisement subscriptions table verified.")

        # 20. Create saved_posts table
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS saved_posts (
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
                PRIMARY KEY (user_id, post_id)
            );
        """))
        logger.info("Saved posts table verified.")

        # 21. Check ads table columns
        logger.info("Checking ads table columns...")
        conn.execute(text("ALTER TABLE ads ADD COLUMN IF NOT EXISTS embedding JSON;"))
        logger.info("Ads table columns verified/updated.")

        # 9. Seed default users
        logger.info("Seeding default users...")
        default_users = [
            {
                "full_name": "Sarah Chen",
                "email": "sarah.chen@example.com",
                "username": "sarahchen",
                "headline": "Senior Product Designer @ TechCorp",
                "bio": "UX/UI expert specializing in design systems and accessibility.",
                "company": "TechCorp",
                "current_position": "Senior Product Designer",
                "location": "San Francisco, CA"
            },
            {
                "full_name": "James Wilson",
                "email": "james.wilson@example.com",
                "username": "jameswilson",
                "headline": "Full Stack Developer @ StartupXYZ",
                "bio": "Passionate about building scalable web applications and learning new technologies.",
                "company": "StartupXYZ",
                "current_position": "Full Stack Developer",
                "location": "Austin, TX"
            },
            {
                "full_name": "Emma Rodriguez",
                "email": "emma.rodriguez@example.com",
                "username": "emmarodriguez",
                "headline": "Product Manager @ InnovateLabs",
                "bio": "Focused on creating products that developers and designers love.",
                "company": "InnovateLabs",
                "current_position": "Product Manager",
                "location": "New York, NY"
            },
            {
                "full_name": "Michael Brown",
                "email": "michael.brown@example.com",
                "username": "michaelbrown",
                "headline": "Data Analyst @ DataViz Co",
                "bio": "Turning raw data into meaningful stories and interactive dashboards.",
                "company": "DataViz Co",
                "current_position": "Data Analyst",
                "location": "Seattle, WA"
            }
        ]

        for u in default_users:
            existing_user = conn.execute(text("SELECT id FROM users WHERE email = :email;"), {"email": u["email"]}).fetchone()
            if not existing_user:
                conn.execute(text("""
                    INSERT INTO users (full_name, email, username, headline, bio, company, current_position, location, is_online, is_profile_completed)
                    VALUES (:full_name, :email, :username, :headline, :bio, :company, :current_position, :location, FALSE, FALSE);
                """), u)
        logger.info("Default users seeded.")
        
    logger.info("All migrations completed successfully!")

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    run_migrations()
