const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');
const Course = require('../models/Course');
const InterviewTemplate = require('../models/InterviewTemplate');
const Question = require('../models/Question');
const InterviewSession = require('../models/InterviewSession');
const VideoSession = require('../models/VideoSession');
const SkillProgress = require('../models/SkillProgress');
const StudyPlan = require('../models/StudyPlan');
const ContactMessage = require('../models/ContactMessage');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mockinterview';

const seedDatabase = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('[Seed] Connected. Clearing previous seed collections...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      CompanyProfile.deleteMany({}),
      StudentProfile.deleteMany({}),
      Course.deleteMany({}),
      InterviewTemplate.deleteMany({}),
      Question.deleteMany({}),
      InterviewSession.deleteMany({}),
      VideoSession.deleteMany({}),
      SkillProgress.deleteMany({}),
      StudyPlan.deleteMany({}),
      ContactMessage.deleteMany({}),
    ]);

    console.log('[Seed] Creating hashed passwords...');
    const adminPass = await bcrypt.hash('Admin@123', 10);
    const googlePass = await bcrypt.hash('Google@123', 10);
    const amazonPass = await bcrypt.hash('Amazon@123', 10);
    const stripePass = await bcrypt.hash('Stripe@123', 10);
    const studentPass = await bcrypt.hash('Student@123', 10);

    // 1. Admin
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@mockinterview.com',
      passwordHash: adminPass,
      role: 'admin',
      status: 'active',
    });

    // 2. Companies
    const googleUser = await User.create({
      name: 'Google Talent & Engineering',
      email: 'recruiter@google.com',
      passwordHash: googlePass,
      role: 'company',
      status: 'active',
    });
    await CompanyProfile.create({
      userId: googleUser._id,
      companyName: 'Google',
      industry: 'Technology & Cloud Infrastructure',
      description: 'Organizing the world’s information and making it universally accessible and useful.',
      website: 'https://careers.google.com',
      logoUrl: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?auto=format&fit=crop&w=150&q=80',
      hiringFocus: ['Distributed Systems', 'Algorithms & Data Structures', 'Scalability', 'Go & C++'],
    });

    const amazonUser = await User.create({
      name: 'Amazon Web Services Recruiting',
      email: 'talent@amazon.com',
      passwordHash: amazonPass,
      role: 'company',
      status: 'active',
    });
    await CompanyProfile.create({
      userId: amazonUser._id,
      companyName: 'Amazon',
      industry: 'Cloud Computing & E-Commerce',
      description: 'Earth’s most customer-centric company, pioneering cloud infrastructure with AWS.',
      website: 'https://amazon.jobs',
      logoUrl: 'https://images.unsplash.com/photo-1523474255658-4af61b1684c4?auto=format&fit=crop&w=150&q=80',
      hiringFocus: ['Leadership Principles', 'Microservices', 'Distributed Databases', 'AWS DevOps'],
    });

    // Pending company for admin review
    const stripeUser = await User.create({
      name: 'Stripe Engineering Recruiter',
      email: 'hiring@stripe.com',
      passwordHash: stripePass,
      role: 'company',
      status: 'pending',
    });
    await CompanyProfile.create({
      userId: stripeUser._id,
      companyName: 'Stripe',
      industry: 'Financial Infrastructure',
      description: 'Financial infrastructure for the internet: millions of businesses rely on Stripe software APIs.',
      website: 'https://stripe.com/jobs',
      hiringFocus: ['API Design', 'Reliability Engineering', 'Ruby & TypeScript'],
    });

    // 3. Students
    const alexUser = await User.create({
      name: 'Alex Chen',
      email: 'alex@student.com',
      passwordHash: studentPass,
      role: 'student',
      status: 'active',
    });
    await StudentProfile.create({
      userId: alexUser._id,
      college: 'University of California, Berkeley',
      degree: 'B.S. in Computer Science',
      graduationYear: 2025,
      targetRoles: ['Full Stack Engineer', 'Backend Engineer'],
      skills: ['React', 'Node.js', 'MongoDB', 'System Design', 'TypeScript', 'Docker', 'Redis'],
      resumeText: 'Alex Chen - Software Engineering Student with experience building scalable web apps using React, Node.js, Express, and MongoDB. Implemented caching with Redis and containerized microservices.',
      resumeData: {
        domain: 'Full Stack Web Development',
        skills: ['React', 'Node.js', 'MongoDB', 'System Design', 'TypeScript', 'Docker', 'Redis'],
        projects: [
          {
            name: 'Distributed Task Queue System',
            summary: 'Engineered an asynchronous distributed worker pipeline processing 5,000 tasks/min with Redis queues.',
            tech: ['Node.js', 'Redis', 'Docker'],
          },
          {
            name: 'Collaborative Code Editor',
            summary: 'Real-time collaborative code workspace using WebSockets and operational transformations with React frontend.',
            tech: ['React', 'WebSockets', 'Express'],
          },
        ],
        experience: ['Software Engineering Intern at CloudPulse (Summer 2024)'],
        education: 'B.S. Computer Science, UC Berkeley, Class of 2025',
      },
    });

    const priyaUser = await User.create({
      name: 'Priya Sharma',
      email: 'priya@student.com',
      passwordHash: studentPass,
      role: 'student',
      status: 'active',
    });
    await StudentProfile.create({
      userId: priyaUser._id,
      college: 'Georgia Tech',
      degree: 'M.S. in Computer Science',
      graduationYear: 2024,
      targetRoles: ['Data Scientist', 'Machine Learning Engineer'],
      skills: ['Python', 'PyTorch', 'SQL', 'FastAPI', 'Pandas', 'Docker'],
      resumeText: 'Priya Sharma - MS CS student specializing in Machine Learning and Data Engineering.',
      resumeData: {
        domain: 'Data Science & Machine Learning',
        skills: ['Python', 'PyTorch', 'SQL', 'FastAPI', 'Pandas', 'Docker'],
        projects: [
          {
            name: 'Predictive Churn Engine',
            summary: 'Trained and deployed XGBoost pipeline with FastAPI microservice achieving 89% precision.',
            tech: ['Python', 'FastAPI', 'Docker'],
          },
        ],
        experience: ['Data Science Research Fellow at AI Lab'],
        education: 'M.S. Computer Science, Georgia Tech',
      },
    });

    // 4. Popular Courses (The 6 required in Section 6)
    const coursesData = [
      {
        title: 'Web Development',
        slug: 'web-development',
        category: 'technical',
        description: 'Master full-stack web interviews: RESTful APIs, React state architecture, async execution, caching, and database schemas.',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Authentication'],
        difficulty: 'medium',
        order: 1,
        createdBy: adminUser._id,
      },
      {
        title: 'Data Science and Python',
        slug: 'data-science-python',
        category: 'technical',
        description: 'Prepare for data science & ML engineering interviews: Python internals, Pandas manipulation, ML model metrics, and SQL query tuning.',
        skills: ['Python', 'Pandas', 'NumPy', 'Machine Learning', 'SQL', 'FastAPI'],
        difficulty: 'medium',
        order: 2,
        createdBy: adminUser._id,
      },
      {
        title: 'Cloud and DevOps',
        slug: 'cloud-devops',
        category: 'technical',
        description: 'Tackle enterprise infrastructure interviews: container orchestration with Docker/K8s, CI/CD pipelines, Terraform, and cloud reliability.',
        skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform', 'Microservices'],
        difficulty: 'hard',
        order: 3,
        createdBy: adminUser._id,
      },
      {
        title: 'Data Structures and Algorithms',
        slug: 'dsa',
        category: 'core-cs',
        description: 'Ace algorithmic problem solving: trees, graphs, dynamic programming, two pointers, and time/space complexity analysis.',
        skills: ['Data Structures', 'Dynamic Programming', 'Graph Algorithms', 'Complexity Analysis'],
        difficulty: 'hard',
        order: 4,
        createdBy: adminUser._id,
      },
      {
        title: 'HR and Communication',
        slug: 'hr-communication',
        category: 'soft-skills',
        description: 'Master behavioral rounds and culture fit using the STAR method: conflict resolution, leadership, salary discussion, and teamwork.',
        skills: ['STAR Method', 'Behavioral Leadership', 'Communication', 'Conflict Resolution'],
        difficulty: 'easy',
        order: 5,
        createdBy: adminUser._id,
      },
      {
        title: 'Resume-based Video Interview',
        slug: 'resume-video-interview',
        category: 'video',
        description: 'Experience real-time AI video interviews that probe your actual resume projects with live verbal delivery and eye-contact evaluation.',
        skills: ['Verbal Delivery', 'Pacing (WPM)', 'Project Architecture', 'Eye Contact'],
        difficulty: 'medium',
        order: 6,
        createdBy: adminUser._id,
      },
    ];

    const createdCourses = await Course.insertMany(coursesData);

    // 5. Question Bank (Admin Bank)
    const questionsData = [
      {
        text: 'Explain the Node.js Event Loop. How do the Microtask queue and Macrotask queue interact with process.nextTick and setImmediate?',
        category: 'technical',
        skill: 'Node.js',
        difficulty: 'hard',
        type: 'technical',
        createdBy: adminUser._id,
      },
      {
        text: 'How does React 18 Concurrent Mode and Fiber architecture optimize UI responsiveness during heavy rendering workloads?',
        category: 'technical',
        skill: 'React',
        difficulty: 'hard',
        type: 'technical',
        createdBy: adminUser._id,
      },
      {
        text: 'Compare MongoDB B-tree indexing with hashed indexes. Under what circumstances would compound index order dramatically affect query performance?',
        category: 'technical',
        skill: 'MongoDB',
        difficulty: 'medium',
        type: 'technical',
        createdBy: adminUser._id,
      },
      {
        text: 'How would you architect a distributed rate-limiter that allows 10,000 requests per minute with low latency across multiple regions?',
        category: 'technical',
        skill: 'System Design',
        difficulty: 'hard',
        type: 'technical',
        createdBy: adminUser._id,
      },
      {
        text: 'Describe a situation where a major bug reached staging or production. How did you triage, resolve it, and implement preventive guardrails?',
        category: 'soft-skills',
        skill: 'Communication & Leadership',
        difficulty: 'medium',
        type: 'behavioral',
        createdBy: adminUser._id,
      },
      {
        text: 'Explain the trade-offs between Optimistic Locking and Pessimistic Locking when handling high-concurrency database transactions.',
        category: 'core-cs',
        skill: 'Databases',
        difficulty: 'medium',
        type: 'technical',
        createdBy: adminUser._id,
      },
      {
        text: 'Why are you specifically interested in this company, and how do you envision contributing to our engineering objectives over the next 18 months?',
        category: 'hr',
        skill: 'Company Alignment',
        difficulty: 'easy',
        type: 'hr',
        createdBy: adminUser._id,
      },
      {
        text: 'What are Docker layer caches, and how can you structure a multi-stage Dockerfile to minimize production image size and build times?',
        category: 'technical',
        skill: 'Docker',
        difficulty: 'medium',
        type: 'technical',
        createdBy: adminUser._id,
      },
    ];

    await Question.insertMany(questionsData);

    // 6. Interview Templates
    const googleTemplate = await InterviewTemplate.create({
      companyId: googleUser._id,
      courseId: createdCourses[0]._id,
      title: 'Google L4/L5 Systems & Full Stack Engineer',
      role: 'Full Stack Software Engineer',
      skills: ['Distributed Systems', 'React', 'Node.js', 'System Design'],
      difficulty: 'hard',
      questionCount: 5,
      durationMinutes: 45,
      customQuestions: [
        {
          question: 'How would you architect a fault-tolerant caching layer for a global web service handling 100,000 queries per second?',
          skill: 'System Design',
          type: 'technical',
        },
        {
          question: 'Explain how virtual DOM reconciliation works in modern React. How do you identify and prevent unnecessary component re-renders?',
          skill: 'React',
          type: 'technical',
        },
        {
          question: 'Walk us through how you would handle network partitions in a distributed NoSQL datastore according to the CAP theorem.',
          skill: 'Distributed Systems',
          type: 'technical',
        },
        {
          question: 'Tell me about a time you had to make a high-stakes technical decision without complete requirements. What steps did you take?',
          skill: 'Decision Making',
          type: 'behavioral',
        },
        {
          question: 'Why does Google’s engineering culture and infrastructure appeal to your long-term career aspirations?',
          skill: 'Culture Fit',
          type: 'hr',
        },
      ],
      aiGenerated: false,
      isActive: true,
    });

    const amazonTemplate = await InterviewTemplate.create({
      companyId: amazonUser._id,
      courseId: createdCourses[2]._id,
      title: 'Amazon SDE II Cloud & Microservices',
      role: 'SDE II (AWS Backend)',
      skills: ['Microservices', 'AWS', 'Docker', 'System Architecture'],
      difficulty: 'hard',
      questionCount: 4,
      durationMinutes: 40,
      customQuestions: [
        {
          question: 'Describe how you would design an asynchronous order processing pipeline with Amazon SQS and Lambda ensuring idempotency.',
          skill: 'AWS Architecture',
          type: 'technical',
        },
        {
          question: 'Amazon strongly values "Customer Obsession" and "Ownership". Share an experience where you went above and beyond to solve a customer defect.',
          skill: 'Leadership Principles',
          type: 'behavioral',
        },
        {
          question: 'How do you monitor distributed traces and prevent cascading failures across interconnected microservices?',
          skill: 'Microservices',
          type: 'technical',
        },
        {
          question: 'What is your strategy for database connection pooling and query optimization under sudden seasonal traffic spikes?',
          skill: 'Database Optimization',
          type: 'technical',
        },
      ],
      aiGenerated: false,
      isActive: true,
    });

    // 7. Seed Student SkillProgress
    const skillsToSeed = [
      { skill: 'React', avgScore: 8.5, attempts: 4, lastScore: 9.0, weaknessLevel: 'strong' },
      { skill: 'Node.js', avgScore: 8.0, attempts: 3, lastScore: 8.5, weaknessLevel: 'strong' },
      { skill: 'System Design', avgScore: 4.8, attempts: 3, lastScore: 4.5, weaknessLevel: 'weak' },
      { skill: 'MongoDB', avgScore: 6.8, attempts: 2, lastScore: 7.0, weaknessLevel: 'moderate' },
      { skill: 'Docker', avgScore: 4.2, attempts: 2, lastScore: 4.0, weaknessLevel: 'weak' },
      { skill: 'Communication & Leadership', avgScore: 7.5, attempts: 3, lastScore: 8.0, weaknessLevel: 'strong' },
    ];

    for (const item of skillsToSeed) {
      await SkillProgress.create({
        studentId: alexUser._id,
        skill: item.skill,
        avgScore: item.avgScore,
        attempts: item.attempts,
        lastScore: item.lastScore,
        weaknessLevel: item.weaknessLevel,
        history: [
          { score: Math.max(2, item.avgScore - 1.2), date: new Date(Date.now() - 7 * 86400000) },
          { score: item.avgScore, date: new Date(Date.now() - 3 * 86400000) },
          { score: item.lastScore, date: new Date() },
        ],
      });
    }

    // 8. Completed Sample Interview Session
    await InterviewSession.create({
      studentId: alexUser._id,
      templateId: googleTemplate._id,
      companyId: googleUser._id,
      status: 'completed',
      overallScore: 8.2,
      shortlistStatus: 'shortlisted',
      startedAt: new Date(Date.now() - 3600000),
      completedAt: new Date(Date.now() - 900000),
      answers: [
        {
          question: 'How would you architect a fault-tolerant caching layer for a global web service handling 100,000 queries per second?',
          skill: 'System Design',
          answer: 'I would implement a multi-tiered caching topology using local in-memory caches (Guava/LRU) combined with a distributed Redis Cluster partitioned by key hashing. To prevent cache stampedes, I would employ probabilistic early expiration and distributed mutex locking.',
          score: 8.5,
          strengths: ['Identified cache stampede mitigation strategies', 'Structured tiering clearly between local and distributed Redis'],
          weaknesses: ['Could specify memory eviction policies (e.g. allkeys-lru) in greater detail'],
          betterAnswer: 'In addition to Redis clustering, deploying Redis replicas with Sentinel or AWS ElastiCache multi-AZ ensures zero-downtime failover with automated read replica offloading.',
          tip: 'Quantify network overhead and replication lag when proposing multi-region cache synchronization.',
          timeTakenSec: 145,
        },
        {
          question: 'Explain how virtual DOM reconciliation works in modern React. How do you identify and prevent unnecessary component re-renders?',
          skill: 'React',
          answer: 'React creates an in-memory representation of the DOM tree. When state changes, it generates a new tree and uses the diffing heuristic (O(n)) to compute minimal real DOM mutations. To prevent re-renders, we use React.memo, useCallback, and useMemo, along with proper state placement.',
          score: 8.8,
          strengths: ['Accurately cited the O(n) diffing complexity heuristic', 'Listed relevant hooks and memoization strategies'],
          weaknesses: ['Did not mention key reconciliation pitfalls with dynamic list indices'],
          betterAnswer: 'Always use stable unique identifiers for list item keys, avoid inline object definitions in JSX props, and leverage the React Profiler DevTool to spot rendering cascades.',
          tip: 'Highlight that state colocation often resolves re-render overhead better than premature memoization.',
          timeTakenSec: 120,
        },
      ],
      overallFeedback: {
        summary: 'Alex demonstrated impressive technical depth in distributed caching architectures and React internal mechanics. Clear articulation, methodical thought process, and strong engineering fundamentals.',
        topStrengths: [
          'Strong command of system scalability and caching mechanisms',
          'Accurate theoretical grounding in React rendering engine',
          'Structured answers with concrete examples',
        ],
        topWeaknesses: [
          'Could elaborate more on observability metrics and automated alerting',
          'Mention trade-offs between memory overhead and latency',
        ],
        nextSteps: [
          'Review advanced distributed consensus protocols (Raft, Paxos)',
          'Practice system design simulations focusing on network partition recovery',
        ],
      },
    });

    // 9. Completed Sample Video Session
    await VideoSession.create({
      studentId: alexUser._id,
      templateId: googleTemplate._id,
      domain: 'Full Stack Web Development',
      status: 'completed',
      recordingConsent: true,
      sharedWithCompany: true,
      overallScore: 8.4,
      deliveryScore: 8.8,
      turns: [
        {
          question: 'Welcome Alex. Can you walk me through the architecture of your Distributed Task Queue System?',
          transcript: 'Certainly! In my task queue project, we needed to process high-throughput background image transformations without blocking our main Express API server. I designed a worker pool using Redis Streams and BullMQ. When jobs arrive, workers acknowledge and process them asynchronously with automatic retry exponential backoff.',
          score: 8.7,
          feedback: 'Excellent breakdown of the producer-consumer decoupled architecture and retry handling.',
          wpm: 128,
          fillerCount: 1,
          eyeContactPct: 88,
          durationSec: 42,
        },
        {
          question: 'How did you handle worker failure or network drops between workers and the Redis cluster?',
          transcript: 'We utilized Redis Stream consumer groups with automatic pending job re-claiming. If a worker died before sending an ACK, an orchestrator process scanned for stalled message locks and reassigned them to healthy workers.',
          score: 8.2,
          feedback: 'Very clear technical explanation of the message recovery pattern and consumer groups.',
          wpm: 132,
          fillerCount: 2,
          eyeContactPct: 91,
          durationSec: 38,
        },
      ],
      report: {
        summary: 'Outstanding video interview performance. The candidate spoke confidently at an ideal speaking pace of 130 WPM, maintained 89% eye contact, and demonstrated deep architectural ownership of their resume projects.',
        strengths: [
          'Clear, crisp voice modulation and confident visual focus',
          'Spoke directly from real hands-on implementation experience',
          'Naturally integrated technical failure recovery concepts',
        ],
        improvements: [
          'Include exact quantitative performance improvements (e.g. latency dropped by 40%)',
          'Pause momentarily before tackling complex multi-part questions',
        ],
        tips: [
          'Continue using this structured approach: Context -> Architecture -> Edge Cases -> Result.',
        ],
      },
    });

    // 10. Sample Contact Message
    await ContactMessage.create({
      name: 'Sarah Jenkins',
      email: 'sarah.j@techuniversity.edu',
      message: 'Hello! I am a computer science career advisor. We would love to explore setting up MockPrep AI for our 2026 graduating batch.',
    });

    console.log('[Seed] Database seeded successfully!');
    console.log('========================================================================');
    console.log('  TEST CREDENTIALS CREATED:');
    console.log('  ----------------------------------------------------------------------');
    console.log('  ADMIN:');
    console.log('    Email:    admin@mockinterview.com');
    console.log('    Password: Admin@123');
    console.log('  COMPANIES:');
    console.log('    Google:   recruiter@google.com   / Google@123   (Active)');
    console.log('    Amazon:   talent@amazon.com      / Amazon@123   (Active)');
    console.log('    Stripe:   hiring@stripe.com      / Stripe@123   (Pending Approval)');
    console.log('  STUDENTS:');
    console.log('    Alex:     alex@student.com       / Student@123  (With resume & stats)');
    console.log('    Priya:    priya@student.com      / Student@123');
    console.log('========================================================================');

    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
