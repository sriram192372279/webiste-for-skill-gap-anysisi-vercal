import type { ResumeScore, SkillGapResult, CareerRisk, RoadmapPlan, PlacementReadiness, RoadmapTask } from '../types';
import { ALIAS_INDEX, SKILL_ALIASES } from './skillDatabase';
import { ROLE_REQUIREMENTS, COMPANY_REQUIREMENTS, ROLE_ROADMAP_TOPICS, getDefaultRoadmapTopics } from './roleDatabase';

// ═══════════════════════════════════════════════════════════════════════════════
// 1. SKILL EXTRACTION ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Intelligently extracts skills from resume text using the alias index.
 * It uses a sliding window (n-grams up to 4 words) to catch multi-word skills like "Jetpack Compose"
 */
export function extractSkills(text: string): string[] {
  const lowerText = text.toLowerCase();
  
  // Remove special characters but keep spaces and some punctuations like +, #, .
  const normalizedText = lowerText.replace(/[^\w\s+#.-]/g, ' ');
  const words = normalizedText.split(/\s+/).filter(Boolean);
  
  const foundSkills = new Set<string>();
  const maxNGram = 4; // Check up to 4 words (e.g., "model view view model")

  for (let i = 0; i < words.length; i++) {
    for (let n = 1; n <= maxNGram; n++) {
      if (i + n > words.length) break;
      
      const phrase = words.slice(i, i + n).join(' ');
      const canonicalSkill = ALIAS_INDEX.get(phrase);
      
      if (canonicalSkill) {
        foundSkills.add(canonicalSkill);
      }
    }
  }

  return Array.from(foundSkills);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. ATS SCORING ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

const RESUME_SECTIONS = [
  'experience', 'education', 'skills', 'projects', 'summary', 
  'objective', 'certifications', 'achievements', 'work', 'internship', 'languages'
];

const ACTION_VERBS = [
  'developed', 'built', 'designed', 'implemented', 'led', 'managed', 'created', 
  'optimized', 'deployed', 'improved', 'reduced', 'increased', 'automated', 
  'collaborated', 'architected', 'engineered', 'spearheaded', 'orchestrated', 
  'streamlined', 'resolved', 'mentored', 'integrated'
];

export function calculateScores(text: string, foundSkills: string[], requiredSkillsCount: number, matchedSkillsCount: number): ResumeScore {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const totalWords = words.length;

  if (totalWords < 50) {
    return {
      ats: 25, technical: 20, readability: 30,
      projectStrength: 10, keywordDensity: 15, employability: 20, overall: 20,
    };
  }

  // 1. ATS Score (Formatting, Sections, Contact)
  let ats = 0;
  const sectionCount = RESUME_SECTIONS.filter(s => lower.includes(s)).length;
  ats += Math.min(35, sectionCount * 7); // Up to 35 points for sections

  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
  const hasPhone = /(\+?\d[\d\s\-().]{8,14}\d)/.test(text);
  const hasLinkedIn = lower.includes('linkedin');
  const hasGithub = lower.includes('github') || lower.includes('gitlab') || lower.includes('bitbucket');
  const hasPortfolio = lower.includes('portfolio') || lower.includes('.com') || lower.includes('.dev') || lower.includes('.io');

  if (hasEmail) ats += 15;
  if (hasPhone) ats += 10;
  if (hasLinkedIn) ats += 10;
  if (hasGithub) ats += 10;
  if (hasPortfolio) ats += 10;
  
  // Penalize for being too short or too long
  if (totalWords < 200) ats -= 10;
  if (totalWords > 1500) ats -= 10;
  
  ats = Math.max(0, Math.min(100, ats));

  // 2. Technical Score (Based on found skills vs required)
  let technical = 0;
  if (requiredSkillsCount > 0) {
    technical = Math.round((matchedSkillsCount / requiredSkillsCount) * 100);
  } else {
    technical = Math.min(100, foundSkills.length * 5); // Fallback
  }
  
  // Bonus for having more skills in general
  technical += Math.min(20, foundSkills.length);
  technical = Math.max(0, Math.min(100, technical));

  // 3. Readability & Impact (Action verbs, metrics)
  let readability = 30; // Base score
  const sentences = text.split(/[.!?\n]+/).filter(s => s.trim().length > 10);
  const avgWords = sentences.length > 0 ? totalWords / sentences.length : 0;
  
  if (avgWords >= 8 && avgWords <= 25) readability += 20;
  
  const actionVerbCount = ACTION_VERBS.filter(v => lower.includes(v)).length;
  readability += Math.min(30, actionVerbCount * 3);
  
  // Check for bullet points (asterisks, dashes, unicode bullets)
  const bulletCount = (text.match(/[\u2022\u25E6\u25CF\u2713\-\*]\s/g) || []).length;
  if (bulletCount > 5) readability += 20;

  readability = Math.max(0, Math.min(100, readability));

  // 4. Project Strength (Metrics, numbers, impact)
  let projectStrength = 20;
  const hasProjects = lower.includes('project') || lower.includes('personal work');
  if (hasProjects) projectStrength += 30;
  
  // Look for quantifiable metrics (e.g., "increased by 20%", "reduced latency by 50ms", "10K users")
  const metricRegex = /\b\d+(?:\.\d+)?(?:%|x|k|m|ms|sec|seconds|users|clients|requests|dollars|\$)\b/gi;
  const metricsFound = (text.match(metricRegex) || []).length;
  projectStrength += Math.min(40, metricsFound * 8);
  
  if (hasGithub) projectStrength += 10;
  projectStrength = Math.max(0, Math.min(100, projectStrength));

  // 5. Keyword Density
  // Ratio of skill keywords to total words, scaled appropriately
  const skillWordCount = foundSkills.join(' ').split(' ').length;
  const densityRatio = skillWordCount / totalWords;
  // Ideal density is around 3-8%
  let keywordDensity = 0;
  if (densityRatio >= 0.02 && densityRatio <= 0.10) {
    keywordDensity = 90 + Math.random() * 10; // Excellent
  } else if (densityRatio > 0.10 && densityRatio <= 0.15) {
    keywordDensity = 70; // Keyword stuffing risk
  } else if (densityRatio < 0.02) {
    keywordDensity = 50 + (densityRatio * 1000); // Too sparse
  } else {
    keywordDensity = 40; // Severe stuffing
  }
  keywordDensity = Math.max(0, Math.min(100, Math.round(keywordDensity)));

  // 6. Employability (Weighted composite)
  const employability = Math.round(
    (ats * 0.15) + 
    (technical * 0.35) + 
    (readability * 0.15) + 
    (projectStrength * 0.25) + 
    (keywordDensity * 0.10)
  );

  // 7. Overall
  const overall = Math.round((ats + technical + readability + projectStrength + keywordDensity + employability) / 6);

  return { ats, technical, readability, projectStrength, keywordDensity, employability, overall };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. SKILL GAP DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

export function generateSkillGap(foundSkills: string[], role: string, company?: string): SkillGapResult {
  // Try to find the exact role, or fallback to Software Developer
  const roleReqs = ROLE_REQUIREMENTS[role] || ROLE_REQUIREMENTS['Software Developer'];
  let requiredSkills = [...roleReqs.required];
  let preferredSkills = [...roleReqs.preferred];

  // If a company is specified and exists in our DB, augment the requirements
  if (company && COMPANY_REQUIREMENTS[company]) {
    const compReqs = COMPANY_REQUIREMENTS[company];
    // Add company tech stack to requirements if not already present
    for (const skill of compReqs.techStack) {
      if (!requiredSkills.includes(skill)) requiredSkills.push(skill);
    }
  }

  const foundSet = new Set(foundSkills.map(s => s.toLowerCase()));
  
  const matchingSkills = requiredSkills.filter(s => foundSet.has(s.toLowerCase()));
  const missingSkills = requiredSkills.filter(s => !foundSet.has(s.toLowerCase()));
  
  // Identify extra skills the user has that are good but not strictly required
  const bonusSkills = foundSkills.filter(s => 
    !requiredSkills.map(r => r.toLowerCase()).includes(s.toLowerCase())
  );

  // Calculate weighted match percentage
  // Required skills are worth 1.0, preferred are worth 0.5 for bonus
  const requiredWeight = requiredSkills.length;
  let score = matchingSkills.length;
  
  const preferredMatches = preferredSkills.filter(s => foundSet.has(s.toLowerCase()));
  score += preferredMatches.length * 0.5;

  let matchPercentage = Math.round((score / requiredWeight) * 100);
  matchPercentage = Math.min(100, Math.max(0, matchPercentage));

  return {
    matchingSkills: [...matchingSkills, ...bonusSkills].slice(0, 15),
    missingSkills,
    weakAreas: missingSkills.slice(0, 5),
    strengthAreas: [...matchingSkills, ...preferredMatches].slice(0, 5),
    matchPercentage,
    role,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. CAREER RISK ASSESSMENT
// ═══════════════════════════════════════════════════════════════════════════════

export function generateCareerRisk(foundSkills: string[], role: string): CareerRisk {
  const lowerFound = foundSkills.map(s => s.toLowerCase());
  const roleReqs = ROLE_REQUIREMENTS[role] || ROLE_REQUIREMENTS['Software Developer'];
  
  const outdatedSkills = foundSkills.filter(s => 
    roleReqs.outdated?.map(o => o.toLowerCase()).includes(s.toLowerCase()) || 
    ['jquery', 'svn', 'flash', 'silverlight', 'soap', 'vb.net', 'cobol'].includes(s.toLowerCase())
  );

  const riskScore = Math.min(95, outdatedSkills.length * 25);
  const riskLevel = riskScore < 25 ? 'safe' : riskScore < 60 ? 'moderate' : 'high';

  const MODERN_REPLACEMENTS: Record<string, string> = {
    'jquery': 'React / Vue / Vanilla JS',
    'svn': 'Git / GitHub',
    'jsp': 'Spring Boot / Next.js',
    'struts': 'Spring Boot / Node.js',
    'soap': 'REST API / GraphQL',
    'flash': 'HTML5 / WebGL',
    'vb.net': 'C# / Python',
    'cobol': 'Java / Python'
  };

  const replacements = outdatedSkills.map(s => ({
    old: s,
    new: MODERN_REPLACEMENTS[s.toLowerCase()] || 'Modern framework equivalent'
  }));

  if (replacements.length === 0) {
    replacements.push({ old: 'No outdated skills detected', new: 'Keep up the great work!' });
  }

  return {
    outdatedSkills,
    lowDemandSkills: outdatedSkills,
    riskScore,
    riskLevel,
    replacements,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 5. ROADMAP GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

function getSubTopics(topic: string, difficulty: string): string[] {
  const t = topic.toLowerCase();
  if (t.includes('javascript') || t.includes('typescript')) {
    return ['Variables, Scope & Closures', 'ES6+ Features', 'Async/Await & Promises', 'Error Handling'];
  }
  if (t.includes('react')) {
    return ['Component Lifecycle & Hooks', 'State Management & Context API', 'Routing & Navigation', 'Performance Optimization'];
  }
  if (t.includes('node') || t.includes('express') || t.includes('backend')) {
    return ['Event Loop Architecture', 'RESTful API Routing', 'Middleware Implementation', 'Database Connection & ORMs'];
  }
  if (t.includes('sql') || t.includes('database')) {
    return ['Schema Design & Normalization', 'Complex Joins & Aggregations', 'Indexes & Performance Tuning', 'Transactions & ACID properties'];
  }
  if (t.includes('python')) {
    return ['Data Types & Structures', 'List Comprehensions', 'OOP in Python', 'File I/O & Exception Handling'];
  }
  if (t.includes('docker') || t.includes('container') || t.includes('kubernetes')) {
    return ['Containerization Basics', 'Image Optimization', 'Volume & Networking', 'Deployment & Orchestration'];
  }
  if (t.includes('aws') || t.includes('cloud') || t.includes('azure')) {
    return ['IAM & Security Policies', 'Compute Services (EC2/Lambda)', 'Storage Solutions', 'Networking (VPC/Subnets)'];
  }
  if (t.includes('html') || t.includes('css') || t.includes('ui')) {
    return ['Semantic Elements', 'Flexbox & CSS Grid', 'Responsive Design & Media Queries', 'Accessibility Best Practices'];
  }
  if (t.includes('test') || t.includes('qa')) {
    return ['Writing Unit Tests', 'Integration Testing', 'Mocking & Spying', 'E2E Testing Setup'];
  }
  if (t.includes('data')) {
    return ['Data Cleaning & Preprocessing', 'Exploratory Data Analysis', 'Building Statistical Models', 'Visualizing Insights'];
  }
  if (difficulty === 'beginner') {
    return ['Understand core concepts and theory', 'Set up development environment', 'Follow basic tutorials', 'Build a simple hello world project'];
  }
  if (difficulty === 'advanced') {
    return ['Analyze system design and architecture', 'Implement performance optimizations', 'Explore advanced design patterns', 'Build a production-ready feature'];
  }
  return ['Review official documentation', 'Practice with hands-on exercises', 'Build a small project integrating the concepts', 'Prepare for technical interview questions'];
}

export function generateRoadmap(role: string, missingSkills: string[], technicalScore: number): RoadmapPlan {
  const isAdvanced = technicalScore >= 75;
  const isBeginner = technicalScore < 45;
  
  let topics = ROLE_ROADMAP_TOPICS[role];
  if (!topics) {
    topics = getDefaultRoadmapTopics(role, missingSkills);
  }

  // Inject top missing skills to the front if they aren't already covered
  const missingInjected: typeof topics = missingSkills.slice(0, 3).map(skill => ({
    topic: `Master ${skill}`,
    estimatedWeeks: 2,
    difficulty: isBeginner ? 'beginner' : 'intermediate'
  }));

  const allTopics = [...missingInjected, ...topics];
  
  // Deduplicate by topic name loosely
  const uniqueTopics = [];
  const seen = new Set();
  for (const t of allTopics) {
    const key = t.topic.toLowerCase().replace(/[^a-z]/g, '');
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTopics.push(t);
    }
  }

  const tasks: RoadmapTask[] = [];
  let currentWeek = 1;

  for (let i = 0; i < Math.min(uniqueTopics.length, 12); i++) { // Cap at 12 weeks
    const t = uniqueTopics[i];
    
    let difficultyTag = '';
    let desc = `Focus on practical implementation and core concepts of ${t.topic}`;
    
    if (t.difficulty === 'advanced') {
      difficultyTag = '[Advanced] ';
      desc = `Deep dive into optimization, design patterns, and scaling ${t.topic}`;
    } else if (t.difficulty === 'beginner') {
      difficultyTag = '[Foundational] ';
      desc = `Introduction to basic syntax and core concepts of ${t.topic}`;
    }

    tasks.push({
      id: `task-${i}`,
      title: `Week ${currentWeek}: ${difficultyTag}${t.topic}`,
      description: desc,
      week: currentWeek,
      day: (currentWeek - 1) * 7 + 1,
      completed: false,
      resources: [`${t.topic} Documentation`, `${t.topic} Interactive Lab`],
      estimatedHours: t.estimatedWeeks * 10,
      subTopics: getSubTopics(t.topic, t.difficulty),
    });
    
    currentWeek++;
  }

  return {
    id: `plan-90-${Date.now()}`,
    duration: 90,
    role,
    tasks,
    completionPercentage: 0
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 6. PLACEMENT READINESS
// ═══════════════════════════════════════════════════════════════════════════════

export function generatePlacementReadiness(score: ResumeScore, skillGap: SkillGapResult, company?: string): PlacementReadiness {
  const technical = Math.round((score.technical + score.keywordDensity) / 2);
  const coding = Math.round(score.projectStrength * 0.9);
  const interview = Math.round((score.readability + score.technical) / 2 * 0.85);
  const overall = Math.round((technical + coding + interview) / 3);

  // Generate company specific readiness
  const match = skillGap.matchPercentage;
  
  // Top tier companies
  const companyReadiness = [];
  
  const generateCompanyScore = (cName: string, basePenalty: number) => {
    let finalScore = match - basePenalty;
    if (company && company.toLowerCase() === cName.toLowerCase()) {
      finalScore += 10; // Boost for targeted company (assuming they tweaked resume)
    }
    return Math.max(20, Math.min(95, finalScore));
  };

  companyReadiness.push({ company: 'TCS', score: generateCompanyScore('TCS', -15) });
  companyReadiness.push({ company: 'Infosys', score: generateCompanyScore('Infosys', -10) });
  companyReadiness.push({ company: 'Accenture', score: generateCompanyScore('Accenture', 0) });
  companyReadiness.push({ company: 'Amazon', score: generateCompanyScore('Amazon', 15) });
  companyReadiness.push({ company: 'Microsoft', score: generateCompanyScore('Microsoft', 20) });
  companyReadiness.push({ company: 'Google', score: generateCompanyScore('Google', 25) });

  return { technical, coding, interview, overall, companyReadiness };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN ANALYSIS ORCHESTRATOR
// ═══════════════════════════════════════════════════════════════════════════════

export function performFullAnalysis(text: string, role: string, company: string = '', industry: string = '') {
  const foundSkills = extractSkills(text);
  
  // Calculate gap first so we know how many required skills exist for the score
  const gap = generateSkillGap(foundSkills, role, company);
  
  const roleReqs = ROLE_REQUIREMENTS[role] || ROLE_REQUIREMENTS['Software Developer'];
  let requiredCount = roleReqs.required.length;
  if (company && COMPANY_REQUIREMENTS[company]) {
    requiredCount = Array.from(new Set([...roleReqs.required, ...COMPANY_REQUIREMENTS[company].techStack])).length;
  }

  const score = calculateScores(text, foundSkills, requiredCount, gap.matchingSkills.length);
  const risk = generateCareerRisk(foundSkills, role);
  const roadmap = generateRoadmap(role, gap.missingSkills, score.technical);
  const placement = generatePlacementReadiness(score, gap, company);

  return {
    score,
    skillGap: gap,
    careerRisk: risk,
    roadmap,
    placementReadiness: placement
  };
}
