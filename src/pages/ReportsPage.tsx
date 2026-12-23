import { Download, FileText, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const REPORTS = [
  { title: 'Complete Career Report', desc: 'Full analysis: scores, gaps, roadmap, recommendations', icon: '📋', pages: 12 },
  { title: 'Skill Gap Analysis', desc: 'Detailed skill comparison and learning priorities', icon: '🎯', pages: 4 },
  { title: 'Company Readiness Report', desc: 'Per-company preparation status and interview tips', icon: '🏢', pages: 8 },
  { title: 'Learning Roadmap Plan', desc: '90-day personalized learning plan with tasks & subtopics', icon: '🗺️', pages: 6 },
  { title: 'Interview Preparation Kit', desc: 'Question bank, tips, and mock interview guide', icon: '💬', pages: 15 },
];

export default function ReportsPage() {
  const { user, resumeScore, skillGap, roadmap, placementReadiness, selectedRole, selectedCompany } = useApp();

  const generateReportContent = (title: string): string => {
    const candidateName = user?.name || 'Engineer Candidate';
    const email = user?.email || 'N/A';
    const timestamp = new Date().toLocaleString();
    const divider = '═'.repeat(72);
    const subDivider = '─'.repeat(72);

    const baseHeader = `
${divider}
PDD FINAL APP — OFFICIAL CAREER INTELLIGENCE REPORT
Report Title:   ${title.toUpperCase()}
Generated At:   ${timestamp}
Candidate:      ${candidateName} (${email})
Target Role:    ${selectedRole}
Target Company: ${selectedCompany}
${divider}
`;

    if (title === 'Complete Career Report') {
      const ats = resumeScore?.ats ?? 'N/A';
      const tech = resumeScore?.technical ?? 'N/A';
      const read = resumeScore?.readability ?? 'N/A';
      const proj = resumeScore?.projectStrength ?? 'N/A';
      const keyw = resumeScore?.keywordDensity ?? 'N/A';
      const emp = resumeScore?.employability ?? 'N/A';
      const overall = resumeScore?.overall ?? 'N/A';

      const matchSkills = skillGap?.matchingSkills?.join(', ') || 'None detected';
      const missSkills = skillGap?.missingSkills?.join(', ') || 'None detected';

      const recs = (resumeScore?.recommendations || []).map((r: any, i: number) => 
        `  ${i + 1}. [${r.priority || 'Action'}] ${r.category ? `(${r.category}) ` : ''}${r.text || r.title || 'Recommendation'}\n     Action: ${r.action || r.desc || r.description || 'Implement feedback'}`
      ).join('\n') || '  • Focus on mastering core competencies for your target role.';

      const roadmapSummary = (roadmap?.tasks || []).slice(0, 6).map((t, i) => 
        `  • Task ${i + 1}: ${t.title} (~${t.estimatedHours || 10}h) — ${t.completed ? '[COMPLETED]' : '[IN PROGRESS]'}`
      ).join('\n') || '  • Complete baseline resume analysis to unlock 90-day milestone steps.';

      return `${baseHeader}
1. EXECUTIVE SUMMARY & OVERALL METRICS
${subDivider}
  • ATS Compatibility Score:    ${ats}/100
  • Technical Depth Rating:     ${tech}/100
  • Resume Readability Score:   ${read}/100
  • Project & Evidence Score:   ${proj}/100
  • Industry Keyword Density:   ${keyw}/100
  • Market Employability Index: ${emp}%
  • Composite Overall Rating:   ${overall}/100

2. SKILL GAP MATRIX
${subDivider}
  [+] Detected Matching Skills (${skillGap?.matchingSkills?.length || 0}):
      ${matchSkills}

  [-] Missing Target Skills (${skillGap?.missingSkills?.length || 0}):
      ${missSkills}

3. AI PRIORITY RECOMMENDATIONS
${subDivider}
${recs}

4. 90-DAY ADAPTIVE LEARNING ROADMAP (SUMMARY)
${subDivider}
${roadmapSummary}

5. VERIFICATION & PRIVACY NOTE
${subDivider}
This technical audit report was generated strictly from your uploaded resume data
and industry benchmark standards.
`;
    }

    if (title === 'Skill Gap Analysis') {
      const matchSkills = (skillGap?.matchingSkills || []).map(s => `  [✔] ${s}`).join('\n') || '  (No matching skills detected yet)';
      const missSkills = (skillGap?.missingSkills || []).map(s => `  [✘] ${s}`).join('\n') || '  (No missing skills detected)';

      return `${baseHeader}
1. TARGET ROLE REQUIREMENTS AUDIT: ${selectedRole}
${subDivider}
Total Matching Skills: ${skillGap?.matchingSkills?.length || 0}
Total Missing Skills:  ${skillGap?.missingSkills?.length || 0}
Match Percentage:      ${skillGap?.matchPercentage || 0}%

2. DETECTED PROFICIENCIES
${subDivider}
${matchSkills}

3. IDENTIFIED CRITICAL SKILL GAPS
${subDivider}
${missSkills}

4. ACCELERATED CLOSURE STRATEGY
${subDivider}
  • Dedicate 15-20 hours per week focusing on the high-weight missing skills above.
  • Complete GitHub portfolio projects demonstrating working code for each missing technology.
  • Re-scan your resume using PDD Final App to verify keyword detection before applying.
`;
    }

    if (title === 'Company Readiness Report') {
      const readinessList = (placementReadiness?.companyReadiness || []).map(c => 
        `  • ${c.company.padEnd(20)}: ${c.score}% Match [${c.score >= 80 ? 'HIGH READINESS' : c.score >= 65 ? 'COMPETITIVE' : 'REQUIRES PREP'}]`
      ).join('\n') || `  • ${selectedCompany}: Target Match Assessment Pending Resume Upload`;

      return `${baseHeader}
1. PLACEMENT READINESS BENCHMARKS
${subDivider}
Target Enterprise: ${selectedCompany}

Company Match Ratings:
${readinessList}

2. TECHNICAL INTERVIEW PLAYBOOK
${subDivider}
  • Round 1: Online Assessment / DSA Screening
    Focus: Data Structures, Arrays, Strings, Trees, Dynamic Programming, SQL queries.
  • Round 2: Core Engineering / Problem Solving
    Focus: Live coding, debugging, time/space complexity analysis.
  • Round 3: System Architecture & Low-Level Design
    Focus: REST APIs, Caching, DB Indexing, Scalability, OOP Design Patterns.
  • Round 4: Behavioral & Leadership Principles
    Focus: STAR technique (Situation, Task, Action, Result), team conflict resolution.
`;
    }

    if (title === 'Learning Roadmap Plan') {
      const taskList = (roadmap?.tasks || []).map((t, i) => 
        `[Phase ${Math.ceil((i + 1) / 4)}] Task: ${t.title}
  Estimated Duration: ${t.estimatedHours || 12} hours
  Status:             ${t.completed ? 'COMPLETED' : 'PENDING'}
  Description:        ${t.description}
  Sub-topics:         ${t.subTopics?.join(', ') || 'Core concepts, hands-on practice, mini-project'}
`
      ).join('\n') || 'No tasks generated yet. Upload your resume to generate a customized 90-day learning plan.';

      return `${baseHeader}
90-DAY ADAPTIVE LEARNING ROADMAP
Total Journey Completion: ${roadmap?.completionPercentage || 0}%
${subDivider}

${taskList}
`;
    }

    // Default: Interview Prep Kit
    return `${baseHeader}
INTERVIEW PREPARATION KIT & TECHNICAL CHEATSHEET
${subDivider}
1. CORE TECHNICAL INTERVIEW TOPICS FOR ${selectedRole.toUpperCase()}:
  • Data Structures: Arrays, HashMaps, Trees, Graphs, Queues
  • Algorithms: Binary Search, BFS/DFS, Two-Pointer technique
  • Architecture: Microservices vs Monolith, REST API Design, SQL vs NoSQL
  • Clean Code: SOLID Principles, DRY, Separation of Concerns

2. BEHAVIORAL QUESTIONS (STAR METHOD):
  • "Tell me about a challenging bug you fixed in production."
  • "How do you handle disagreements with teammates regarding technical choices?"
  • "Describe a project you delivered under tight deadlines."

3. BEST PRACTICES:
  • Always clarify ambiguity before coding.
  • Think out loud and explain trade-offs.
  • Test edge cases (null inputs, empty arrays, large bounds).
`;
  };

  const handleDownload = (title: string) => {
    const content = generateReportContent(title);
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="section-label w-fit"><FileText size={14} className="mr-1 inline text-primary-400" /> Professional Documentation</div>
        <h2 className="text-2xl font-display font-bold text-white">Export Career Reports</h2>
        <p className="text-slate-400 mt-1">Download comprehensive, data-driven intelligence reports for your career portfolio</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {REPORTS.map(report => (
          <div key={report.title} className="glass-card p-6 hover:scale-[1.01] hover:border-primary-500/40 transition-all flex flex-col justify-between">
            <div className="space-y-3 mb-5">
              <div className="flex items-start justify-between">
                <div className="text-3xl p-2.5 rounded-xl bg-white/5 border border-white/10 w-fit">{report.icon}</div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20">
                  {report.pages} Pages Equivalent
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{report.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{report.desc}</p>
              </div>
            </div>

            <button 
              onClick={() => handleDownload(report.title)} 
              className="btn-primary w-full text-xs font-bold py-2.5 flex items-center justify-center gap-2 shadow-glow-blue"
            >
              <Download size={14} /> Download {report.title}
            </button>
          </div>
        ))}
      </div>

      <div className="glass-card p-4 flex items-center gap-3 border border-emerald-500/20 bg-emerald-500/5">
        <ShieldCheck size={18} className="text-emerald-400 flex-shrink-0" />
        <p className="text-xs text-slate-300">
          All reports are generated directly from your live session data and ATS screen results. Files export cleanly in markdown format for easy sharing, archiving, and printing.
        </p>
      </div>
    </div>
  );
}
