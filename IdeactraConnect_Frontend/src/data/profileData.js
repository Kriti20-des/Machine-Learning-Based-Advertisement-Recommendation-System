export const defaultProfile = {
  id: 'me',
  full_name: 'Jane Doe',
  name: 'Jane Doe',
  username: 'janedoe',
  headline: 'Full Stack Engineer | React, FastAPI & Cloud Architectures | Open to Opportunities',
  location: 'San Francisco, CA',
  website: 'github.com/janedoe',
  verification_status: 'Verified Premium Executive',
  verificationStatus: 'Verified Premium Executive',
  profile_picture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=256',
  cover_image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000',
  bio: 'I am a passionate Full Stack Software Engineer with a strong foundation in modern web architectures. I love building polished, responsive applications using React, Tailwind CSS, FastAPI, and PostgreSQL. Active open-source contributor and software design enthusiast.',
  followers_count: 247,
  following_count: 186,
  connections_count: 125,
  profile_views: 457,
  skills: [
    { id: 's1', name: 'React' },
    { id: 's2', name: 'FastAPI' },
    { id: 's3', name: 'PostgreSQL' },
    { id: 's4', name: 'Python' },
    { id: 's5', name: 'JavaScript' },
    { id: 's6', name: 'Tailwind CSS' }
  ],
  experience: [
    {
      company: 'IdeactraConnect',
      role: 'Frontend Contributor',
      start_date: '2026-01-01',
      end_date: '',
      description: 'Redesigned core profile, network, and real-time messaging layouts to deliver a modern professional networking interface.',
      current: true
    },
    {
      company: 'Tech Solutions Inc',
      role: 'Web Development Intern',
      start_date: '2025-06-01',
      end_date: '2025-08-31',
      description: 'Developed responsive client dashboards and optimized database query speeds by 20% using indexed PostgreSQL columns.',
      current: false
    }
  ],
  education: [
    {
      college: 'Stanford University',
      degree: 'B.S. in Computer Science',
      start_year: '2022',
      end_year: '2026'
    }
  ],
  certifications: [
    {
      name: 'AWS Certified Cloud Practitioner',
      organization: 'Amazon Web Services (AWS)',
      issue_date: '2025-11-12',
      credential_url: 'https://aws.amazon.com'
    },
    {
      name: 'Full Stack Web Engineering',
      organization: 'Udemy',
      issue_date: '2024-08-15',
      credential_url: 'https://udemy.com'
    }
  ],
  projects: [
    {
      title: 'IdeactraConnect Messaging UI',
      description: 'Designed a high-fidelity real-time messaging UI with conversation list filtering, online badges, typing animations, and responsive sliding sheets.',
      technologies: 'React, Tailwind CSS, Lucide Icons',
      github_url: 'https://github.com/janedoe/ideactra-messaging',
      live_url: 'https://ideactrac.com/messaging'
    },
    {
      title: 'Career Chatbot Integration',
      description: 'Built a conversational AI assistant integrated into the social dashboard that answers career roadmap queries and conducts mock interview sessions.',
      technologies: 'FastAPI, React, Google Gemini API',
      github_url: 'https://github.com/janedoe/career-chatbot'
    }
  ]
};

export const mockProfiles = {
  'rahul_sharma': {
    id: 'rahul_sharma',
    full_name: 'Rahul Sharma',
    name: 'Rahul Sharma',
    username: 'rahul_sharma',
    headline: 'Product Manager @ Groww | ex-Razorpay | IIT Bombay',
    location: 'Bengaluru, Karnataka, India',
    website: 'groww.in',
    verification_status: 'Verified Standard Professional',
    verificationStatus: 'Verified Standard Professional',
    profile_picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256',
    cover_image: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1000',
    bio: 'Product Manager with 3+ years of experience scaling consumer fintech applications. Passionate about building seamless onboarding screens, payment processing pipelines, and SIP investment engines that simplify wealth creation for millions of users.',
    followers_count: 512,
    following_count: 310,
    connections_count: 320,
    profile_views: 890,
    skills: [
      { id: 's1', name: 'Product Management' },
      { id: 's2', name: 'SQL & Analytics' },
      { id: 's3', name: 'Agile Methodologies' },
      { id: 's4', name: 'Fintech Products' },
      { id: 's5', name: 'A/B Testing' }
    ],
    experience: [
      {
        company: 'Groww',
        role: 'Product Manager - Investments',
        start_date: '2025-01-01',
        end_date: '',
        description: 'Optimizing mutual fund investment checkouts and scaling onboarding screens to lower customer drop-offs by 15%.',
        current: true
      },
      {
        company: 'Razorpay',
        role: 'Associate Product Manager',
        start_date: '2023-06-01',
        end_date: '2024-12-31',
        description: 'Managed integration pipelines for global card processing and improved merchant transaction completion rates by 4%.',
        current: false
      }
    ],
    education: [
      {
        college: 'Indian Institute of Technology, Bombay',
        degree: 'B.Tech in Computer Science',
        start_year: '2019',
        end_year: '2023'
      }
    ],
    certifications: [
      {
        name: 'Product Strategy Certification',
        organization: 'Reforge',
        issue_date: '2024-09-10'
      }
    ],
    projects: [
      {
        title: 'Razorpay Smart Checkout SDK',
        description: 'Re-architected client checkout flows to store customer credentials securely and support one-tap credit card purchases.',
        technologies: 'React Native, Node.js, Redis',
        github_url: 'https://github.com'
      }
    ]
  },
  'priya_singh': {
    id: 'priya_singh',
    full_name: 'Priya Singh',
    name: 'Priya Singh',
    username: 'priya_singh',
    headline: 'UI/UX Lead @ Cred | Keynote Speaker | Dribbble Top 50',
    location: 'Mumbai, Maharashtra, India',
    website: 'priyadesigns.com',
    verification_status: 'Verified Premium Executive',
    verificationStatus: 'Verified Premium Executive',
    profile_picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=256',
    cover_image: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1000',
    bio: 'Award-winning digital designer with a focus on dark mode layouts, high-fidelity micro-interactions, and gamified conversion engines. Heading core membership reward pages at Cred. Co-host of the weekly design podcast DesignSprint.',
    followers_count: 1420,
    following_count: 420,
    connections_count: 856,
    profile_views: 2310,
    skills: [
      { id: 's1', name: 'UI/UX Design' },
      { id: 's2', name: 'Figma & Design Systems' },
      { id: 's3', name: 'Interaction Design' },
      { id: 's4', name: 'Prototyping' },
      { id: 's5', name: 'User Research' }
    ],
    experience: [
      {
        company: 'Cred',
        role: 'UI/UX Design Lead',
        start_date: '2024-03-01',
        end_date: '',
        description: 'Designing high-converting gamified coins and rewards layouts. Overseeing the Cred design system tokens and transitions.',
        current: true
      },
      {
        company: 'Zomato',
        role: 'Senior Product Designer',
        start_date: '2022-02-01',
        end_date: '2024-02-28',
        description: 'Redesigned the cart checkout funnel and food delivery tracking interface, boosting daily active order flow by 8%.',
        current: false
      }
    ],
    education: [
      {
        college: 'National Institute of Design (NID), Ahmedabad',
        degree: 'Master of Design in Interaction Design',
        start_year: '2019',
        end_year: '2021'
      }
    ],
    certifications: [
      {
        name: 'Human-Computer Interaction Specialist',
        organization: 'Nielsen Norman Group',
        issue_date: '2023-05-18'
      }
    ],
    projects: [
      {
        title: 'Cred Coins Spinner Board',
        description: 'Crafted the premium 3D wheel spinner rewards interface inside the mobile application featuring physics-based rotation math.',
        technologies: 'Figma, React Native, Reanimated v3',
        live_url: 'https://cred.club'
      }
    ]
  }
};

/**
 * Utility helper to resolve a profile by identifier or username.
 * Returns defaultProfile when passing 'me' or matching the current user.
 */
export function getProfileById(identifier) {
  if (!identifier || identifier === 'me' || identifier === defaultProfile.id || identifier === defaultProfile.username) {
    return defaultProfile;
  }
  return mockProfiles[identifier] || null;
}

/**
 * Returns an array of all profiles including defaultProfile.
 */
export function getAllProfiles() {
  return [defaultProfile, ...Object.values(mockProfiles)];
}

/**
 * Utility to filter profiles based on search string matching name or headline.
 */
export function searchProfiles(query = '') {
  const searchTerm = query.toLowerCase().trim();
  if (!searchTerm) return getAllProfiles();

  return getAllProfiles().filter((p) => 
    p.full_name.toLowerCase().includes(searchTerm) ||
    p.headline.toLowerCase().includes(searchTerm) ||
    p.username.toLowerCase().includes(searchTerm)
  );
}