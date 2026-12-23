export interface User {
  id: string; name: string; email: string; avatar?: string;
  role: 'user' | 'admin'; createdAt: string; targetRole?: string; targetCompany?: string;
  level?: number; expPoints?: number; learningStreak?: number; lastActiveDate?: number; targetIndustry?: string;
}
export interface SectionDetail {
  name: string;
  found: boolean;
  status: 'present' | 'missing' | 'weak';
  detail: string;
}

export interface RecommendationDetail {
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  text: string;
  action: string;
}

export interface AtsPipelineStep {
  step: string;
  status: 'pass' | 'warning' | 'fail';
  description: string;
}

export interface SkillCoverageInfo {
  requiredTotal: number;
  requiredMatched: number;
  preferredTotal: number;
  preferredMatched: number;
  coveragePct: number;
  score?: number;
}

export interface JobTitleAlignmentInfo {
  matched: boolean;
  detectedTitles: string[];
  score: number;
  suggestion: string;
}

export interface ExperienceImpactInfo {
  actionVerbsCount: number;
  metricsCount: number;
  quantifiableMetricsCount?: number;
  experienceYearsDetected: number;
  score: number;
}

export interface PartialSkillMatch {
  skill: string;
  relatedSkills: string[];
  reason: string;
}
export interface MissingSkillDetail {
  skill: string;
  required: boolean;
  reason: string;
}
export interface JdAnalysisResult {
  technicalSkills: string[];
  nonTechnicalSkills: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  matchedSkills: string[];
  partialMatches: PartialSkillMatch[];
  missingSkills: MissingSkillDetail[];
  coveragePct: number;
}
export interface RoleRecommendationItem {
  role: string;
  overallScore: number;
  matchPercentage: number;
  matchedCount: number;
  requiredTotal: number;
  matchingSkills: string[];
  missingSkills: string[];
  isCoreRole: boolean;
}
export interface SavedAnalysisSnapshot {
  id: string;
  createdAt: string;
  fileName: string;
  role: string;
  company: string;
  industry: string;
  resumeText: string;
  jobDescription?: string;
  score: ResumeScore;
  skillGap: SkillGapResult;
  careerRisk: CareerRisk;
  roadmap: RoadmapPlan;
  placementReadiness: PlacementReadiness;
  jdAnalysis?: JdAnalysisResult | null;
}
export interface ResumeScore {
  ats: number; technical: number; readability: number;
  projectStrength: number; keywordDensity: number; employability: number; overall: number;
  sectionAnalysis?: SectionDetail[];
  skillCoverage?: SkillCoverageInfo;
  jobTitleAlignment?: JobTitleAlignmentInfo;
  experienceImpact?: ExperienceImpactInfo;
  educationScore?: number;
  projectsScore?: number;
  certificationsScore?: number;
  formattingAtsScore?: number;
  positiveFactors?: string[];
  negativeFactors?: string[];
  missingKeywords?: string[];
  missingRequiredSkills?: string[];
  missingPreferredSkills?: string[];
  recommendations?: RecommendationDetail[];
  pipelineSteps?: AtsPipelineStep[];
  disclaimer?: string;
}
export interface SkillGapResult {
  matchingSkills: string[]; missingSkills: string[]; weakAreas: string[];
  strengthAreas: string[]; matchPercentage: number; role: string;
}
export interface FutureSkill {
  name: string; demand6m: number; demand12m: number; demand24m: number;
  category: string; trending: boolean;
}
export interface CareerRisk {
  outdatedSkills: string[]; lowDemandSkills: string[]; riskScore: number;
  riskLevel: 'safe' | 'moderate' | 'high'; replacements: { old: string; new: string }[];
}
export interface RoadmapTask {
  id: string; title: string; description: string; week: number; day: number;
  completed: boolean; resources: string[]; estimatedHours: number;
  subTopics?: string[];
}
export interface RoadmapPlan {
  id: string; duration: 30 | 60 | 90; role: string;
  tasks: RoadmapTask[]; completionPercentage: number;
  completedTasks?: number;
  totalTasks?: number;
}
export interface HiringRound {
  round: number; name: string; duration: string; difficulty: string;
  description: string; tips: string[]; commonMistakes: string[];
}
export interface CompanyRatings {
  overall: number;
  workLifeBalance: number;
  careerGrowth: number;
  culture: number;
}

export interface Company {
  id: string; name: string; logo: string; overview: string;
  technologies: string[]; culture: string[];
  salaryRange: { min: number; max: number; currency: string };
  eligibility: string[]; difficulty: 'Easy' | 'Medium' | 'Hard' | 'Very Hard';
  hiringRounds: HiringRound[]; color: string;
  headquarters?: string;
  employeeCount?: string;
  keyProducts?: string[];
  avgCtcFresher?: string;
  avgCtcExperienced?: string;
  interviewPrepTips?: string[];
  rejectionMistakes?: string[];
  ratings?: CompanyRatings;
  industry?: string;
}
export interface InterviewQuestion {
  id: string; question: string;
  category: 'aptitude' | 'coding' | 'technical' | 'hr' | 'oops' | 'sql' | 'dsa';
  difficulty: 'Easy' | 'Medium' | 'Hard'; company?: string; answer?: string;
}
export interface RoleInfo {
  id: string; title: string; overview: string; requiredSkills: string[];
  salaryRange: { min: number; max: number }; dailyResponsibilities: string[];
  futureScope: string; learningPath: string[]; certifications: string[]; projects: string[];
}
export interface ResumeVersion {
  id: string; version: number; uploadedAt: string; atsScore: number;
  employabilityScore: number; skillCount: number; improvements: string[];
}
export interface Achievement {
  id: string; title: string; description: string; icon: string; earned: boolean;
  earnedAt?: string; level: 'beginner' | 'intermediate' | 'advanced' | 'placement' | 'industry';
}
export interface ChatMessage {
  id: string; role: 'user' | 'assistant'; content: string; timestamp: string;
}
export interface PlacementReadiness {
  technical: number; coding: number; interview: number;
  companyReadiness: { company: string; score: number }[]; overall: number;
}
export interface JobNotification {
  id: string; company: string; title: string; location: string; type: string;
  salary: string; postedAt: string; requirements: string[]; logo?: string; color?: string;
}

