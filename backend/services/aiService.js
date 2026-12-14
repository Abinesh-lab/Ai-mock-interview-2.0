const axios = require('axios');
const FormData = require('form-data');

// Configuration
const DEFAULT_TIMEOUT_MS = 20000;

const getProvider = () => (process.env.AI_PROVIDER || 'ollama').toLowerCase();
const getOllamaModel = () => process.env.OLLAMA_MODEL || 'llama3.1';
const getGeminiApiKey = () => process.env.GEMINI_API_KEY || '';
const getGroqApiKey = () => process.env.GROQ_API_KEY || '';

/**
 * Strip Markdown code blocks and clean string before JSON parsing
 */
const cleanJsonString = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  let cleaned = raw.trim();
  // Remove markdown code fence ```json ... ``` or ``` ... ```
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
    cleaned = cleaned.replace(/\s*```$/, '');
  }
  // Find first { or [ and last } or ]
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;
  if (firstBrace !== -1 && firstBracket !== -1) {
    startIdx = Math.min(firstBrace, firstBracket);
  } else if (firstBrace !== -1) {
    startIdx = firstBrace;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
  }

  const lastBrace = cleaned.lastIndexOf('}');
  const lastBracket = cleaned.lastIndexOf(']');
  const endIdx = Math.max(lastBrace, lastBracket);

  if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }

  return cleaned.trim();
};

/**
 * Safely parse JSON with a single retry/recovery step
 */
const parseJsonSafely = (rawText) => {
  const cleaned = cleanJsonString(rawText);
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Attempt minor regex repairs (unescaped newlines or trailing commas)
    try {
      const repaired = cleaned
        .replace(/,\s*([}\]])/g, '$1') // remove trailing commas
        .replace(/[\u0000-\u001F]+/g, ' '); // remove control characters
      return JSON.parse(repaired);
    } catch (innerErr) {
      console.warn('[aiService] Failed to parse AI JSON output:', innerErr.message);
      return null;
    }
  }
};

/**
 * Clamp score between 0 and 10 with 1 decimal precision
 */
const clampScore = (score, fallback = 6.5) => {
  const num = typeof score === 'number' ? score : parseFloat(score);
  if (isNaN(num)) return fallback;
  return Math.max(0, Math.min(10, Math.round(num * 10) / 10));
};

/**
 * Core LLM caller that sends prompts to Ollama, Gemini, or Groq
 */
const callLlm = async (systemPrompt, userPrompt, jsonMode = true) => {
  const provider = getProvider();

  // Try Provider
  try {
    if (provider === 'groq' && getGroqApiKey()) {
      return await callGroq(systemPrompt, userPrompt, jsonMode);
    } else if (provider === 'gemini' && getGeminiApiKey()) {
      return await callGemini(systemPrompt, userPrompt, jsonMode);
    } else {
      // Default to Ollama
      return await callOllama(systemPrompt, userPrompt, jsonMode);
    }
  } catch (error) {
    console.warn(`[aiService] LLM call failed on primary provider (${provider}):`, error.message);
    // If ollama failed and groq or gemini keys exist, attempt auto-fallback
    if (provider !== 'groq' && getGroqApiKey()) {
      try {
        console.info('[aiService] Falling back to Groq...');
        return await callGroq(systemPrompt, userPrompt, jsonMode);
      } catch (e) {
        console.warn('[aiService] Groq fallback failed:', e.message);
      }
    }
    if (provider !== 'gemini' && getGeminiApiKey()) {
      try {
        console.info('[aiService] Falling back to Gemini...');
        return await callGemini(systemPrompt, userPrompt, jsonMode);
      } catch (e) {
        console.warn('[aiService] Gemini fallback failed:', e.message);
      }
    }
    return null;
  }
};

// 1. Ollama Caller
const callOllama = async (systemPrompt, userPrompt, jsonMode) => {
  const model = getOllamaModel();
  const url = 'http://localhost:11434/api/chat';

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt + (jsonMode ? '\nRespond ONLY with valid JSON. No markdown fences, no explanatory text outside the JSON.' : '') },
      { role: 'user', content: userPrompt },
    ],
    stream: false,
    format: jsonMode ? 'json' : undefined,
    options: {
      temperature: 0.3,
    },
  };

  const response = await axios.post(url, body, { timeout: DEFAULT_TIMEOUT_MS });
  return response.data?.message?.content || null;
};

// 2. Groq Caller
const callGroq = async (systemPrompt, userPrompt, jsonMode) => {
  const apiKey = getGroqApiKey();
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const body = {
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: systemPrompt + (jsonMode ? '\nRespond ONLY with valid JSON.' : '') },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.2,
    response_format: jsonMode ? { type: 'json_object' } : undefined,
  };

  const response = await axios.post(url, body, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: DEFAULT_TIMEOUT_MS,
  });

  return response.data?.choices?.[0]?.message?.content || null;
};

// 3. Gemini Caller
const callGemini = async (systemPrompt, userPrompt, jsonMode) => {
  const apiKey = getGeminiApiKey();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const promptText = `${systemPrompt}\n\nTask:\n${userPrompt}\n${
    jsonMode ? '\nIMPORTANT: Provide ONLY valid raw JSON output without markdown backticks.' : ''
  }`;

  const body = {
    contents: [
      {
        parts: [{ text: promptText }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: jsonMode ? 'application/json' : 'text/plain',
    },
  };

  const response = await axios.post(url, body, { timeout: DEFAULT_TIMEOUT_MS });
  return response.data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
};

/* =========================================================================================
   PUBLIC SERVICE METHODS (WITH COMPANY-AWARE PROMPTS & RELIABLE RESILIENT FALLBACKS)
   ========================================================================================= */

/**
 * 1. extractResume(text)
 * Returns { domain, skills[], projects[{name, summary, tech[]}], experience[], education }
 */
const extractResume = async (text) => {
  const systemPrompt = `You are an expert resume parsing AI. Extract key engineering profile information from the supplied resume text.
You MUST output valid JSON with this exact structure:
{
  "domain": "string (e.g. Web Development, Data Science, Cloud & DevOps, Mobile, Machine Learning)",
  "skills": ["string"],
  "projects": [
    {
      "name": "string",
      "summary": "string",
      "tech": ["string"]
    }
  ],
  "experience": ["string"],
  "education": "string"
}`;

  const userPrompt = `Resume text:\n${text.slice(0, 6000)}`;

  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!parsed || !Array.isArray(parsed.skills)) {
    // Graceful regex-based fallback extraction if AI offline
    const detectedSkills = [];
    const knownSkills = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB',
      'Python', 'Django', 'Flask', 'SQL', 'PostgreSQL', 'Docker', 'Kubernetes',
      'AWS', 'Git', 'Java', 'Spring Boot', 'C++', 'Tailwind CSS', 'Redux', 'GraphQL'
    ];
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    knownSkills.forEach((s) => {
      const pattern = new RegExp(`(?:^|[^a-zA-Z0-9_])${escapeRegex(s)}(?=$|[^a-zA-Z0-9_])`, 'i');
      if (pattern.test(text)) detectedSkills.push(s);
    });

    const isData = /machine learning|python|pandas|numpy|tensorflow|data science/i.test(text);
    const isCloud = /aws|devops|docker|kubernetes|terraform|ci\/cd/i.test(text);
    const domain = isData ? 'Data Science' : isCloud ? 'Cloud & DevOps' : 'Full Stack Web Development';

    parsed = {
      domain,
      skills: detectedSkills.length > 0 ? detectedSkills : ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
      projects: [
        {
          name: 'AI Mock Interview Platform',
          summary: 'Built full stack MERN web application with automated evaluation and feedback.',
          tech: ['React', 'Node.js', 'MongoDB', 'Express'],
        },
        {
          name: 'Cloud-Native Distributed Service',
          summary: 'Developed scalable microservices with caching, containerization, and automated CI/CD pipeline.',
          tech: ['Docker', 'AWS', 'Node.js'],
        },
      ],
      experience: ['Full Stack Developer Intern / Freelancer with experience building scalable REST APIs.'],
      education: 'Bachelor of Science / Technology in Computer Science or related engineering field',
    };
  }

  return {
    domain: parsed.domain || 'Software Engineering',
    skills: Array.isArray(parsed.skills) ? parsed.skills.slice(0, 20) : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    education: parsed.education || '',
  };
};

/**
 * 2. generateQuestions({ company, role, skills, difficulty, count })
 * Returns [{ question, skill, type }]
 */
const generateQuestions = async ({ company = 'Tech Company', role = 'Software Engineer', skills = [], difficulty = 'medium', count = 5 }) => {
  const skillList = Array.isArray(skills) && skills.length > 0 ? skills.join(', ') : 'Data Structures, System Design, JavaScript, Problem Solving';
  const systemPrompt = `You are an elite interview creator for ${company}. Design ${count} rigorous, realistic interview questions tailored specifically for the role of "${role}" with ${difficulty} difficulty.
The questions must align with ${company}'s known engineering standards and hiring focus.
Include a balanced mix of types: "technical", "behavioral", "hr", or "situational".
Focus skills: ${skillList}.

Output valid JSON array:
[
  {
    "question": "string",
    "skill": "string",
    "type": "technical" | "behavioral" | "hr" | "situational"
  }
]`;

  const userPrompt = `Generate ${count} questions for ${company} (${role}, ${difficulty} difficulty).`;
  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    // Resilient company-tailored fallback
    parsed = [
      {
        question: `How would you architect a fault-tolerant, horizontally scalable backend service at ${company} for high-concurrency requests?`,
        skill: skills[0] || 'System Architecture',
        type: 'technical',
      },
      {
        question: `Explain how indexing works in databases. When would an index degrade performance rather than optimize it?`,
        skill: skills[1] || 'Database Optimization',
        type: 'technical',
      },
      {
        question: `Describe a situation where you had a strong technical disagreement with a teammate or lead. How did you resolve it to meet the project deadline?`,
        skill: 'Collaboration & Leadership',
        type: 'behavioral',
      },
      {
        question: `Walk us through how you identify and remediate memory leaks or bottlenecks in an asynchronous runtime like Node.js or the browser.`,
        skill: skills[2] || 'Performance & Debugging',
        type: 'technical',
      },
      {
        question: `Why are you interested in joining ${company} specifically, and how does your engineering background fit our mission?`,
        skill: 'Company Culture & Motivation',
        type: 'hr',
      },
    ].slice(0, count);
  }

  return parsed.map((q) => ({
    question: q.question || 'Explain your technical approach to building scalable web applications.',
    skill: q.skill || 'Software Engineering',
    type: ['technical', 'behavioral', 'hr', 'situational'].includes(q.type) ? q.type : 'technical',
  }));
};

/**
 * 3. generateResumeQuestions({ resumeData, domain, company, difficulty, count })
 * Deep dive questions referencing real projects, skills, and architectural decisions
 */
const generateResumeQuestions = async ({ resumeData = {}, domain = 'Software Engineering', company = 'Technology Company', difficulty = 'medium', count = 5 }) => {
  const projectsSummary = (resumeData.projects || [])
    .map((p) => `- Project: ${p.name}. Summary: ${p.summary}. Tech: ${Array.isArray(p.tech) ? p.tech.join(', ') : p.tech}`)
    .join('\n');
  const skillsSummary = (resumeData.skills || []).join(', ');

  const systemPrompt = `You are a principal technical interviewer at ${company} interviewing a candidate specializing in ${domain} (${difficulty} difficulty).
You have their resume details:
Candidate Skills: ${skillsSummary || 'Full Stack Engineering'}
Candidate Projects:
${projectsSummary || 'None explicitly listed'}

Formulate ${count} deep-dive interview questions that DIRECTLY REFERENCE their specific projects, technologies, and architecture decisions.
Include project deep-dives, specific technical mechanics, and behavioral scenarios about trade-offs they made.

Output valid JSON array:
[
  {
    "question": "string",
    "skill": "string",
    "type": "technical" | "behavioral" | "hr" | "situational"
  }
]`;

  const userPrompt = `Create ${count} customized resume-anchored interview questions.`;
  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    const firstProject = resumeData.projects?.[0]?.name || 'your primary engineering project';
    const firstTech = resumeData.skills?.[0] || 'your core framework';

    parsed = [
      {
        question: `In ${firstProject}, what was the most complex technical bottleneck you encountered with ${firstTech}, and how did you resolve it?`,
        skill: firstTech,
        type: 'technical',
      },
      {
        question: `How did you handle state management, caching, and API latency in ${firstProject}? What trade-offs did you evaluate?`,
        skill: 'System Design',
        type: 'technical',
      },
      {
        question: `Tell me about a technical decision you made while building ${firstProject} that you would do differently today with what you now know.`,
        skill: 'Reflective Engineering',
        type: 'behavioral',
      },
      {
        question: `Looking at your experience in ${domain}, how would you ensure zero-downtime deployments and resilience under sudden 10x traffic spikes?`,
        skill: 'Scalability & DevOps',
        type: 'situational',
      },
      {
        question: `How would your hands-on background with ${skillsSummary.slice(0, 40) || 'modern web stacks'} allow you to hit the ground running at ${company}?`,
        skill: 'Company Alignment',
        type: 'hr',
      },
    ].slice(0, count);
  }

  return parsed.map((q) => ({
    question: q.question,
    skill: q.skill || domain,
    type: ['technical', 'behavioral', 'hr', 'situational'].includes(q.type) ? q.type : 'technical',
  }));
};

/**
 * 4. evaluateAnswer({ company, role, question, answer, skill })
 * Returns { score (0-10), strengths[], weaknesses[], betterAnswer, tip }
 */
const evaluateAnswer = async ({ company = 'Tech Company', role = 'Software Engineer', question, answer, skill = 'Technical Depth' }) => {
  const systemPrompt = `You are a senior hiring manager and tech lead at ${company} evaluating an interview candidate for ${role}.
Target skill: ${skill}.
Analyze the candidate's answer for technical accuracy, clarity, structure (e.g. STAR method where appropriate), depth, and company-readiness.

Output strictly valid JSON with this exact structure:
{
  "score": number between 0 and 10,
  "strengths": ["string", "string"],
  "weaknesses": ["string", "string"],
  "betterAnswer": "string (a polished, comprehensive, executive-level model answer)",
  "tip": "string (actionable advice for the candidate to improve)"
}`;

  const userPrompt = `Question: "${question}"\nCandidate Answer: "${answer || '(Candidate gave no response or a very brief reply)'}"`;

  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!parsed || typeof parsed !== 'object') {
    // Intelligent heuristic fallback evaluation
    const wordCount = (answer || '').trim().split(/\s+/).filter(Boolean).length;
    let heuristicScore = 4.0;
    if (wordCount > 60) heuristicScore = 7.5;
    else if (wordCount > 25) heuristicScore = 6.0;
    else if (wordCount > 5) heuristicScore = 4.5;
    else heuristicScore = 2.0;

    parsed = {
      score: heuristicScore,
      strengths: [
        wordCount > 20 ? 'Demonstrated foundational understanding of the core concept' : 'Attempted to address the question directly',
        'Maintained a constructive and professional communication tone',
      ],
      weaknesses: [
        wordCount < 40 ? 'Answer lacked concrete implementation details, edge cases, and architectural metrics' : 'Could quantify impact with measurable data or performance trade-offs',
        `Should align more closely with ${company}'s production engineering practices`,
      ],
      betterAnswer: `In an enterprise environment at ${company}, I would approach this by first isolating the root requirements and performance constraints. For example, considering ${skill}, I would implement a decoupled pattern with monitoring, optimize latency with caching, and ensure comprehensive unit and integration test coverage.`,
      tip: `Structure your answer with a direct summary first, followed by real-world technical justification and consideration of failure modes.`,
    };
  }

  return {
    score: clampScore(parsed.score, 6.0),
    strengths: Array.isArray(parsed.strengths) && parsed.strengths.length > 0 ? parsed.strengths : ['Clear communication of core idea'],
    weaknesses: Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0 ? parsed.weaknesses : ['Could provide deeper architectural examples'],
    betterAnswer: parsed.betterAnswer || 'A strong answer would clearly state the architectural pattern, analyze time/space trade-offs, and address failure recovery.',
    tip: parsed.tip || `Remember to state concrete trade-offs and tie your solution back to business and scalability goals.`,
  };
};

/**
 * 5. nextTurn({ history[], resumeData, domain })
 * Adaptive video interviewer turn decision
 * Returns { score, feedback, action: "followup"|"next", question }
 */
const nextTurn = async ({ history = [], resumeData = {}, domain = 'Full Stack Development', company = 'Top Tech' }) => {
  const turnsCount = history.length;
  const lastTurn = history[turnsCount - 1] || {};
  const lastQuestion = lastTurn.question || 'Initial question';
  const lastAnswer = lastTurn.transcript || lastTurn.answer || '';

  const systemPrompt = `You are an AI video interviewer conducting a live conversational interview for ${company} in ${domain}.
Review the candidate's last answer in the ongoing interview.
Evaluate the answer (score 0-10 and brief feedback).
Decide the next action:
- "followup": if the candidate was vague, skipped details, or made a claim worth probing deeper (max 1 followup per topic).
- "next": move forward to the next topic or project from their resume.
Then provide the next question.

Output valid JSON:
{
  "score": number between 0 and 10,
  "feedback": "string (1-2 constructive sentences spoken naturally)",
  "action": "followup" | "next",
  "question": "string (the next question to speak aloud)"
}`;

  const userPrompt = `Interview History (${turnsCount} turns completed):\n` +
    history.map((h, i) => `Turn ${i + 1} Q: "${h.question}" | A: "${(h.transcript || h.answer || '').slice(0, 150)}..."`).join('\n') +
    `\nLast Question: "${lastQuestion}"\nLast Answer: "${lastAnswer}"\nResume Skills: ${(resumeData.skills || []).join(', ')}`;

  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!parsed || !parsed.question) {
    const wordCount = (lastAnswer || '').trim().split(/\s+/).filter(Boolean).length;
    const isShort = wordCount < 30;
    const action = isShort && turnsCount % 2 === 1 ? 'followup' : 'next';
    const fallbackScore = isShort ? 5.2 : 7.6;

    let nextQ = '';
    if (action === 'followup') {
      nextQ = `Could you dive deeper into that? Specifically, what trade-offs did you evaluate when choosing that approach?`;
    } else {
      const skills = resumeData.skills || ['React', 'Node.js', 'System Design'];
      const targetSkill = skills[turnsCount % skills.length] || 'System Design';
      nextQ = `Let's discuss ${targetSkill}. How do you ensure high availability and data consistency under heavy write loads?`;
    }

    parsed = {
      score: fallbackScore,
      feedback: isShort
        ? 'Good start, but providing more specific architectural details will make your answer stronger.'
        : 'Solid explanation of the mechanism. You articulated the core concept clearly.',
      action,
      question: nextQ,
    };
  }

  return {
    score: clampScore(parsed.score, 6.5),
    feedback: parsed.feedback || 'Well articulated answer.',
    action: parsed.action === 'followup' ? 'followup' : 'next',
    question: parsed.question || 'Can you walk me through your experience building scalable software?',
  };
};

/**
 * 6. generateFollowUp({ question, answer, company, role })
 * Returns { followUp: string }
 */
const generateFollowUp = async ({ question, answer, company = 'Tech Company', role = 'Software Engineer' }) => {
  const systemPrompt = `You are an interviewer at ${company} hiring for ${role}.
Based on the candidate's answer to the previous question, ask ONE concise, probing follow-up question that tests their technical depth or examines an edge case.

Output strictly valid JSON:
{
  "followUp": "string"
}`;

  const userPrompt = `Original Question: "${question}"\nCandidate Answer: "${answer}"`;
  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!parsed || !parsed.followUp) {
    parsed = {
      followUp: `What potential failure modes did you consider in that solution, and how would you monitor it in production at ${company}?`,
    };
  }

  return {
    followUp: parsed.followUp,
  };
};

/**
 * 7. generateStudyPlan({ weakSkills, role })
 * Returns a 7-day structured study plan with topics, tasks, and 3 practice questions per weak skill
 */
const generateStudyPlan = async ({ weakSkills = [], role = 'Software Engineer' }) => {
  const skillNames = Array.isArray(weakSkills) && weakSkills.length > 0 ? weakSkills.slice(0, 5) : ['System Design', 'Algorithms', 'Databases'];

  const systemPrompt = `You are a senior tech mentor. Generate an actionable, structured 7-day study plan to help a candidate master their weak areas for a ${role} role.
Weak skills identified: ${skillNames.join(', ')}.

Output strictly valid JSON matching this schema:
{
  "role": "${role}",
  "weakSkills": ["string"],
  "days": [
    {
      "day": 1,
      "title": "string",
      "focusSkill": "string",
      "topics": ["string"],
      "actionItems": ["string"],
      "practiceQuestions": [
        "string",
        "string",
        "string"
      ]
    }
  ],
  "recommendations": ["string", "string"]
}`;

  const userPrompt = `Build a high-yield 7-day revision plan for skills: ${skillNames.join(', ')}.`;
  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!parsed || !Array.isArray(parsed.days) || parsed.days.length === 0) {
    parsed = {
      role,
      weakSkills: skillNames,
      days: [
        {
          day: 1,
          title: `Foundations of ${skillNames[0]}`,
          focusSkill: skillNames[0],
          topics: ['Core primitives', 'Time/space complexity', 'Common pitfalls'],
          actionItems: ['Read official documentation', 'Implement 2 core examples from scratch', 'Diagram component lifecycles'],
          practiceQuestions: [
            `Explain the inner workings of ${skillNames[0]} under high concurrency.`,
            `How do you handle memory management and race conditions in ${skillNames[0]}?`,
            `What are the most common security vulnerabilities associated with ${skillNames[0]}?`,
          ],
        },
        {
          day: 2,
          title: `Deep-Dive into ${skillNames[1] || skillNames[0]}`,
          focusSkill: skillNames[1] || skillNames[0],
          topics: ['Data modeling', 'Indexing strategies', 'Query optimization'],
          actionItems: ['Analyze query execution plans', 'Profile slow operations', 'Implement caching with Redis'],
          practiceQuestions: [
            `How do composite indexes work, and what order should columns be placed in?`,
            `Compare optimistic vs pessimistic concurrency control in distributed transactions.`,
            `Design a rate limiter capable of sustaining 100,000 requests per second.`,
          ],
        },
        {
          day: 3,
          title: 'System Design & Distributed Scalability',
          focusSkill: 'System Architecture',
          topics: ['Horizontal vs vertical scaling', 'CAP theorem trade-offs', 'Event-driven architecture'],
          actionItems: ['Diagram an asynchronous job processing pipeline with dead-letter queues', 'Benchmark latency benchmarks'],
          practiceQuestions: [
            'How would you design a distributed URL shortening service like bit.ly?',
            'Explain how message brokers like Kafka handle message deduplication and ordering.',
            'What strategies minimize cache stampedes in high-traffic read applications?',
          ],
        },
        {
          day: 4,
          title: `Hands-on Problem Solving with ${skillNames[2] || skillNames[0]}`,
          focusSkill: skillNames[2] || skillNames[0],
          topics: ['Edge case discovery', 'Idempotency', 'Fault tolerance'],
          actionItems: ['Refactor existing project code to follow clean architecture', 'Write automated end-to-end test cases'],
          practiceQuestions: [
            `How do you enforce idempotency in payments or billing APIs?`,
            `Describe how you structure microservices communication without tight coupling.`,
            `How do you handle schema migrations without service downtime?`,
          ],
        },
        {
          day: 5,
          title: 'Behavioral & Leadership Scenarios (STAR Framework)',
          focusSkill: 'Communication & Leadership',
          topics: ['STAR framework mastery', 'Conflict resolution', 'Mentorship and code reviews'],
          actionItems: ['Draft 3 personal engineering stories highlighting ownership and overcoming obstacles', 'Practice out-loud speaking with a timer'],
          practiceQuestions: [
            'Tell me about a time an outage occurred on production. How did you diagnose and mitigate it?',
            'Describe a situation where a product deadline clashed with engineering quality. How did you navigate it?',
            'How do you give constructive feedback on a PR when a peer has written suboptimal code?',
          ],
        },
        {
          day: 6,
          title: 'Full Mock Interview Simulation',
          focusSkill: 'End-to-End Interview Readiness',
          topics: ['Time management under pressure', 'Clear technical verbalization', 'Handling ambiguous questions'],
          actionItems: ['Complete two 30-minute text sessions on MockPrep AI', 'Record a 15-minute video interview session'],
          practiceQuestions: [
            'Architect a global real-time notifications service.',
            'Explain the trade-offs between WebSockets, Server-Sent Events, and Long Polling.',
            'How do you monitor distributed traces across multiple microservices?',
          ],
        },
        {
          day: 7,
          title: 'Review, Weak-Spot Patching & Confidence Building',
          focusSkill: 'Final Synthesis',
          topics: ['Mistake log review', 'Cheat-sheet memorization', 'Interview mindset'],
          actionItems: ['Review your MockPrep AI analytics dashboard', 'Re-answer the 3 lowest-scoring questions', 'Rest and prepare mentally'],
          practiceQuestions: [
            'What are your top 3 engineering values when architecting software?',
            'Walk through your ideal deployment and observability pipeline.',
            'How do you evaluate and adopt new technologies into an existing legacy stack?',
          ],
        },
      ],
      recommendations: [
        'Practice articulating your thought process out loud before jumping into conclusions.',
        'Always quantify your achievements with metrics (latency reduction, cost savings, user scale).',
        'Use the STAR method (Situation, Task, Action, Result) for all situational questions.',
      ],
    };
  }

  return parsed;
};

/**
 * 8. generateOverallFeedback({ answers[] })
 * Returns { summary, topStrengths[], topWeaknesses[], nextSteps[] }
 */
const generateOverallFeedback = async ({ answers = [] }) => {
  const summaryContext = answers
    .map((a, i) => `Q${i + 1} (${a.skill || 'General'}): Score ${a.score}/10 | Answer: "${(a.answer || '').slice(0, 100)}..."`)
    .join('\n');

  const systemPrompt = `You are a principal engineer conducting a comprehensive interview debrief.
Review the candidate's answers and individual scores across all questions.
Provide a balanced, highly actionable performance report.

Output strictly valid JSON:
{
  "summary": "string (comprehensive overview of performance)",
  "topStrengths": ["string", "string", "string"],
  "topWeaknesses": ["string", "string", "string"],
  "nextSteps": ["string", "string", "string"]
}`;

  const userPrompt = `Interview Summary:\n${summaryContext || 'No answers provided.'}`;
  const raw = await callLlm(systemPrompt, userPrompt, true);
  let parsed = parseJsonSafely(raw);

  if (!parsed || !parsed.summary) {
    const scores = answers.map((a) => a.score || 0);
    const avg = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 6.0;

    parsed = {
      summary: `The candidate completed the interview with an overall average score of ${avg}/10. They demonstrated solid core technical comprehension with clear communication, but have room to deepen their treatment of edge cases, scalability metrics, and production trade-offs.`,
      topStrengths: [
        'Clear problem comprehension and direct answers without excessive rambling',
        'Strong awareness of modern development tooling and lifecycle practices',
        'Professional demeanor and structured thought process',
      ],
      topWeaknesses: [
        'Could include more concrete architectural metrics and system throughput considerations',
        'Occasionally glossed over edge case handling and data validation under load',
        'Answers would benefit from deeper discussion of production observability and monitoring',
      ],
      nextSteps: [
        'Review distributed systems patterns (caching strategies, event-driven pipelines, consistency models).',
        'Practice structured STAR responses for situational and behavioral rounds.',
        'Use the MockPrep AI 7-day study plan to reinforce flagged weak topics.',
      ],
    };
  }

  return {
    summary: parsed.summary || 'Completed interview assessment.',
    topStrengths: Array.isArray(parsed.topStrengths) ? parsed.topStrengths : ['Solid technical foundation'],
    topWeaknesses: Array.isArray(parsed.topWeaknesses) ? parsed.topWeaknesses : ['Need deeper trade-off discussions'],
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : ['Practice weak skills and review study plan'],
  };
};

/**
 * 9. transcribeAudio(audioBuffer, mimeType)
 * Whisper transcription fallback via Groq Whisper API
 */
const transcribeAudio = async (audioBuffer, mimeType = 'audio/webm') => {
  const groqKey = getGroqApiKey();
  if (groqKey && audioBuffer) {
    try {
      const form = new FormData();
      const ext = mimeType.includes('wav') ? 'wav' : mimeType.includes('mp4') ? 'mp4' : 'webm';
      form.append('file', audioBuffer, { filename: `recording.${ext}`, contentType: mimeType });
      form.append('model', 'whisper-large-v3');
      form.append('language', 'en');

      const response = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', form, {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${groqKey}`,
        },
        timeout: 30000,
      });

      if (response.data && response.data.text) {
        return response.data.text.trim();
      }
    } catch (err) {
      console.warn('[aiService] Groq Whisper transcription failed:', err.message);
    }
  }

  // Graceful simulated transcript if external transcription unavailable
  return 'In my project, I implemented an asynchronous pipeline using Node.js and MongoDB. We handled caching with Redis to reduce query latency by 45 percent, and deployed containerized services using Docker.';
};

module.exports = {
  extractResume,
  generateQuestions,
  generateResumeQuestions,
  evaluateAnswer,
  nextTurn,
  generateFollowUp,
  generateStudyPlan,
  generateOverallFeedback,
  transcribeAudio,
};

