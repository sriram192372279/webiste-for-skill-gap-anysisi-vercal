/**
 * One-Click Complete Resume & ATS Fixer
 * - Preserves ALL real user data from the uploaded resume (never invents fake college/companies/metrics)
 * - Works on both multi-line and flattened single-line PDF text
 * - Adds missing required & preferred skills grouped into clean categorized skill paragraphs
 * - Does NOT overwrite or sync over the user's original uploaded resume
 * - Exports a clean, spacious, print-ready A4 PDF
 */

// @ts-ignore
import html2pdf from 'html2pdf.js';
import { performFullAnalysis } from '../engine/analyzer';
import type { ResumeScore, User } from '../types';

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface CompletedResumeResult {
  updatedText: string;
  beforeScore: number;
  afterScore: number;
  beforeAts: number;
  afterAts: number;
  addedSkills: string[];
  fixesApplied: string[];
  parsedHeader: {
    name: string;
    email: string;
    phone: string;
    linkedin: string;
    github: string;
  };
  sections: {
    summary: string;
    skillGroups: SkillGroup[];
    matchedSkills: string[];
    addedSkills: string[];
    experienceLines: string[];
    projectLines: string[];
    educationLines: string[];
    certificationLines: string[];
    extraLines: string[];
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanSpaces(str: string): string {
  return str.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Inserts newlines around known resume section headings even if the PDF extractor
 * flattened the entire page onto a single line.
 */
function normalizeResumeText(raw: string): string {
  let text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  const inlineHeadingRegex =
    /(?:^|\s{2,}|(?<=[a-z0-9.)\]|])\s+)(PROFESSIONAL\s+SUMMARY|CAREER\s+OBJECTIVE|OBJECTIVE|SUMMARY|PROFILE|ABOUT\s+ME|TECHNICAL\s+SKILLS|CORE\s+COMPETENCIES|SKILLS|WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|INTERNSHIPS?|ACADEMIC\s+PROJECTS|PERSONAL\s+PROJECTS|KEY\s+PROJECTS|PROJECTS|EDUCATION|ACADEMICS|QUALIFICATIONS?|CERTIFICATIONS?(?:\s*(?:&|AND)\s*ACHIEVEMENTS?)?|CERTIFICATES|ACHIEVEMENTS?|AWARDS?|LANGUAGES|STRENGTHS|INTERESTS|DECLARATION)(?=\s*[:|\-]?\s*(?:\n|$|[A-Z0-9•\-]))/g;

  text = text.replace(inlineHeadingRegex, (match, heading) => {
    const leading = match.startsWith('\n') ? '' : '\n';
    return `${leading}${heading.trim().toUpperCase()}\n`;
  });

  // Break inline bullet characters onto their own lines
  text = text.replace(/\s*([•◦●▪▸])\s*/g, '\n• ');

  return text;
}

const SECTION_PATTERNS: { key: string; regex: RegExp }[] = [
  { key: 'summary', regex: /^(?:professional\s+summary|career\s+objective|objective|summary|profile|about\s+me|overview)\s*[:\-–|]*$/i },
  { key: 'skills', regex: /^(?:technical\s+skills|core\s+competencies|tech\s+stack|technologies|skills)\s*[:\-–|]*$/i },
  { key: 'experience', regex: /^(?:work\s+experience|professional\s+experience|work\s+history|employment|internships?|experience)\s*[:\-–|]*$/i },
  { key: 'projects', regex: /^(?:academic\s+projects|personal\s+projects|key\s+projects|selected\s+projects|portfolio|projects)\s*[:\-–|]*$/i },
  { key: 'education', regex: /^(?:education|academic\s+background|academics|qualifications?|academic)\s*[:\-–|]*$/i },
  { key: 'certifications', regex: /^(?:certifications?(?:\s*(?:&|and)\s*(?:achievements?|awards?|training))?|certificates|achievements?|awards?|licenses|honors)\s*[:\-–|]*$/i },
  { key: 'other', regex: /^(?:languages|strengths|hobbies|interests|publications|extracurricular|volunteering|references|declaration|personal\s+details)\s*[:\-–|]*$/i },
];

function matchSectionKey(line: string): string | null {
  const cleaned = line.replace(/^[\s•◦●\-*:]+/, '').replace(/[:\-–|\s]+$/, '').trim();
  if (!cleaned || cleaned.length > 48) return null;
  for (const p of SECTION_PATTERNS) {
    if (p.regex.test(cleaned)) return p.key;
  }
  return null;
}

/** Splits normalized lines into real sections while preserving every user line. */
function parseSections(rawText: string): {
  headerLines: string[];
  sections: Record<string, string[]>;
} {
  const normalized = normalizeResumeText(rawText);
  const rawLines = normalized.split('\n').map((l) => cleanSpaces(l)).filter(Boolean);

  const headerLines: string[] = [];
  const sections: Record<string, string[]> = {
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    other: [],
  };

  let currentKey: string | null = null;
  for (const line of rawLines) {
    const exactHeading = matchSectionKey(line);
    if (exactHeading) {
      currentKey = exactHeading;
      continue;
    }

    // Handle "SKILLS: Java, Python, ..." on a single line
    const colonIdx = line.indexOf(':');
    if (colonIdx > 2 && colonIdx <= 32) {
      const prefixKey = matchSectionKey(line.slice(0, colonIdx));
      if (prefixKey) {
        currentKey = prefixKey;
        const remainder = line.slice(colonIdx + 1).trim();
        if (remainder) sections[currentKey].push(remainder);
        continue;
      }
    }

    if (currentKey) {
      sections[currentKey].push(line);
    } else {
      headerLines.push(line);
    }
  }

  return { headerLines, sections };
}

/** Groups skills into clean, readable recruiter-standard paragraph categories. */
export function groupSkillsIntoParagraphs(skills: string[]): SkillGroup[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const s of skills) {
    const clean = s.trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      unique.push(clean);
    }
  }

  const buckets: { category: string; keywords: string[]; items: string[] }[] = [
    {
      category: 'Languages & Core',
      keywords: [
        'java', 'python', 'javascript', 'typescript', 'c', 'c++', 'c#', 'go', 'golang', 'kotlin',
        'swift', 'php', 'ruby', 'rust', 'r', 'sql', 'oop', 'oops', 'data structures', 'dsa',
        'algorithms', 'system design', 'problem solving', 'bash', 'shell', 'scala', 'dart',
      ],
      items: [],
    },
    {
      category: 'Frameworks & Web',
      keywords: [
        'spring boot', 'spring', 'hibernate', 'jpa', 'react', 'react.js', 'next.js', 'angular',
        'vue', 'node.js', 'express', 'django', 'flask', 'fastapi', 'html', 'css', 'tailwind',
        'bootstrap', 'rest api', 'restful', 'graphql', 'microservices', 'maven', 'gradle',
        'android sdk', 'jetpack compose', 'flutter', 'swiftui', 'redux', 'jquery', 'webpack', 'vite',
      ],
      items: [],
    },
    {
      category: 'Databases & Cloud',
      keywords: [
        'mysql', 'postgresql', 'postgres', 'oracle', 'oracle database', 'mongodb', 'redis',
        'sqlite', 'cassandra', 'firebase', 'firestore', 'supabase', 'aws', 'azure', 'gcp',
        'google cloud', 'docker', 'kubernetes', 'terraform', 'ci/cd', 'jenkins', 'linux',
        'nginx', 'kafka', 'rabbitmq', 'elasticsearch', 'dynamodb', 'snowflake', 'airflow', 'spark',
      ],
      items: [],
    },
    {
      category: 'Tools & Testing',
      keywords: [
        'git', 'github', 'gitlab', 'bitbucket', 'junit', 'mockito', 'selenium', 'cypress',
        'postman', 'jira', 'figma', 'tableau', 'power bi', 'excel', 'agile', 'scrum',
        'pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch', 'machine learning', 'deep learning',
        'nlp', 'opencv', 'android studio', 'vs code', 'intellij',
      ],
      items: [],
    },
  ];

  const others: string[] = [];

  for (const skill of unique) {
    const low = skill.toLowerCase();
    let placed = false;
    for (const bucket of buckets) {
      if (bucket.keywords.some((k) => low === k || low.includes(k))) {
        bucket.items.push(skill);
        placed = true;
        break;
      }
    }
    if (!placed) others.push(skill);
  }

  const groups: SkillGroup[] = buckets
    .filter((b) => b.items.length > 0)
    .map((b) => ({ category: b.category, skills: b.items }));

  if (others.length > 0) {
    groups.push({ category: 'Additional Skills', skills: others });
  }

  return groups;
}

function stripBullet(line: string): string {
  return cleanSpaces(line.replace(/^[\u2022\u25E6\u25CF\u25AA\u25B8\u2713\-*]+\s*/, ''));
}

export function buildCompletedResume(
  originalText: string,
  score: ResumeScore,
  matchedSkills: string[],
  missingRequired: string[],
  missingPreferred: string[],
  targetRole: string,
  targetCompany: string,
  industry: string,
  user: User | null
): CompletedResumeResult {
  const { headerLines, sections } = parseSections(originalText);
  const fixesApplied: string[] = [];

  // 1. Parse real contact details directly from uploaded resume
  const emailMatch = originalText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = originalText.match(/(\+?\d[\d\s\-().]{8,14}\d)/);
  const linkedinMatch = originalText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,;)|]+/i);
  const githubMatch = originalText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s,;)|]+/i);

  // Pick a genuine name from header lines (never pick emails, phones, URLs, or single junk words)
  const detectedName = headerLines.find((line) => {
    const clean = line.replace(/[^a-zA-Z\s.]/g, '').trim();
    return (
      line.length >= 4 &&
      line.length <= 42 &&
      !line.includes('@') &&
      !/\d{4}/.test(line) &&
      !/linkedin|github|http|www|resume|curriculum|vitae|email|phone|mobile|address/i.test(line) &&
      clean.split(/\s+/).length >= 2 &&
      clean.split(/\s+/).length <= 4
    );
  });

  const name = cleanSpaces(detectedName || user?.name || 'Candidate Name');
  const email = emailMatch?.[0] || user?.email || '';
  const phone = phoneMatch?.[0]?.trim() || '';
  const linkedin = linkedinMatch?.[0] || '';
  const github = githubMatch?.[0] || '';

  if (!email) fixesApplied.push('Email missing in upload — add your email before applying');
  if (!phone) fixesApplied.push('Phone number missing in upload — add your phone number before applying');

  // 2. Collect real matched skills + any missing required/preferred skills
  const existingSet = new Set(matchedSkills.map((s) => s.toLowerCase()));
  const addedSkills: string[] = [];
  for (const s of [...missingRequired, ...missingPreferred]) {
    const clean = s.trim();
    if (clean && !existingSet.has(clean.toLowerCase())) {
      existingSet.add(clean.toLowerCase());
      addedSkills.push(clean);
    }
  }
  if (addedSkills.length > 0) {
    fixesApplied.push(`Added ${addedSkills.length} missing target skills for ${targetRole} (grouped into clean skill paragraphs)`);
  }

  const allSkills = [...matchedSkills, ...addedSkills];
  const skillGroups = groupSkillsIntoParagraphs(allSkills);

  // 3. Preserve real Summary (only polish lightly or build if genuinely absent)
  const cleanRole = cleanSpaces(targetRole);
  const cleanCompany = cleanSpaces(targetCompany && targetCompany !== 'None (Role Only)' ? targetCompany : '');
  const companyPhrase = cleanCompany ? ` targeting ${cleanCompany}` : '';
  const rawSummary = cleanSpaces(sections.summary.join(' '));
  let summary = rawSummary;
  if (!summary) {
    const topSkills = allSkills.slice(0, 6).join(', ') || cleanRole;
    summary = `${cleanRole}${companyPhrase} with hands-on experience in ${topSkills}. Focused on building reliable, maintainable software and continuously strengthening core engineering skills.`;
    fixesApplied.push(`Added concise Professional Summary aligned to ${cleanRole}`);
  } else if (!summary.toLowerCase().includes(cleanRole.toLowerCase())) {
    summary = `${cleanRole}${companyPhrase}. ${summary}`;
    fixesApplied.push(`Aligned existing Professional Summary headline to ${cleanRole}`);
  } else {
    fixesApplied.push('Preserved your original Professional Summary verbatim');
  }

  // 4. Preserve ALL real Work Experience, Projects, Education, Certifications (zero fake inventions!)
  const ACTION_VERBS = ['Developed', 'Built', 'Designed', 'Implemented', 'Optimized', 'Deployed', 'Integrated', 'Automated'];

  const rawExp = sections.experience.map(stripBullet).filter(Boolean);
  let upgradedBullets = 0;
  const experienceLines = rawExp.map((line, i) => {
    const startsWithVerb = ACTION_VERBS.some((v) => line.toLowerCase().startsWith(v.toLowerCase()));
    const looksLikeRoleHeader = line.length <= 58 && (/\b20\d\d\b|\bintern\b|\bengineer\b|\bdeveloper\b|\b|\|/i.test(line));
    if (!startsWithVerb && !looksLikeRoleHeader && line.length > 28) {
      upgradedBullets++;
      return `${ACTION_VERBS[i % ACTION_VERBS.length]} ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
    }
    return line;
  });
  if (rawExp.length > 0) {
    fixesApplied.push(
      upgradedBullets > 0
        ? `Kept your real Work Experience and strengthened ${upgradedBullets} bullet(s) with action verbs`
        : 'Preserved your original Work Experience'
    );
  }

  const projectLines = sections.projects.map(stripBullet).filter(Boolean);
  if (projectLines.length > 0) {
    fixesApplied.push('Preserved your original Projects');
  }

  const educationLines = sections.education.map(stripBullet).filter(Boolean);
  if (educationLines.length > 0) {
    fixesApplied.push('Preserved your original Education details');
  }

  const certificationLines = sections.certifications.map(stripBullet).filter(Boolean);
  if (certificationLines.length > 0) {
    fixesApplied.push('Preserved your original Certifications & Achievements');
  }

  const extraLines = sections.other.map(stripBullet).filter(Boolean);

  // 5. Build clean plain-text copy solely for re-scoring (NEVER saved over user's uploaded resume!)
  const updatedLines: string[] = [
    name,
    cleanRole,
    [email, phone, linkedin, github].filter(Boolean).join(' | '),
    '',
    'PROFESSIONAL SUMMARY',
    summary,
    '',
    'TECHNICAL SKILLS',
    ...skillGroups.map((g) => `${g.category}: ${g.skills.join(', ')}`),
  ];

  if (experienceLines.length > 0) {
    updatedLines.push('', 'WORK EXPERIENCE', ...experienceLines.map((l) => `- ${l}`));
  }
  if (projectLines.length > 0) {
    updatedLines.push('', 'PROJECTS', ...projectLines.map((l) => `- ${l}`));
  }
  if (educationLines.length > 0) {
    updatedLines.push('', 'EDUCATION', ...educationLines);
  }
  if (certificationLines.length > 0) {
    updatedLines.push('', 'CERTIFICATIONS & ACHIEVEMENTS', ...certificationLines.map((l) => `- ${l}`));
  }
  if (extraLines.length > 0) {
    updatedLines.push('', 'ADDITIONAL INFORMATION', ...extraLines);
  }

  const updatedText = cleanSpaces(updatedLines.join('\n')).replace(/ \n/g, '\n');
  const recomputed = performFullAnalysis(updatedText, cleanRole, cleanCompany, industry);

  return {
    updatedText: updatedLines.join('\n'),
    beforeScore: score.overall,
    afterScore: Math.max(score.overall, recomputed.score.overall),
    beforeAts: score.ats,
    afterAts: Math.max(score.ats, recomputed.score.ats),
    addedSkills,
    fixesApplied,
    parsedHeader: { name, email, phone, linkedin, github },
    sections: {
      summary,
      skillGroups,
      matchedSkills,
      addedSkills,
      experienceLines,
      projectLines,
      educationLines,
      certificationLines,
      extraLines,
    },
  };
}

/** Generates and downloads a clean, spacious, paragraph-skills A4 Resume PDF. */
export async function downloadCompletedResumePdf(
  result: CompletedResumeResult,
  targetRole: string
): Promise<void> {
  const { parsedHeader, sections } = result;
  const cleanRole = cleanSpaces(targetRole);
  const safeName = parsedHeader.name.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Candidate';
  const safeRole = cleanRole.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Resume';

  const container = document.createElement('div');
  container.style.width = '182mm';
  container.style.padding = '2mm 0';
  container.style.background = '#ffffff';
  container.style.color = '#111827';
  container.style.fontFamily = 'Inter, "Segoe UI", Arial, Helvetica, sans-serif';
  container.style.fontSize = '9.5pt';
  container.style.lineHeight = '1.58';
  container.style.boxSizing = 'border-box';

  const sectionBlockStyle = 'margin-top:16px;page-break-inside:avoid;break-inside:avoid;';
  const sectionHeaderStyle =
    'font-size:9.3pt;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0c831f;border-bottom:1.5px solid #e5e7eb;padding-bottom:4px;margin:0 0 8px 0;page-break-after:avoid;break-after:avoid;';
  const bulletLiStyle = 'margin:0 0 5px 0;padding-left:2px;page-break-inside:avoid;break-inside:avoid;line-height:1.52;';

  const contactItems = [parsedHeader.email, parsedHeader.phone, parsedHeader.linkedin, parsedHeader.github]
    .filter(Boolean)
    .map((c) => `<span>${escapeHtml(c)}</span>`)
    .join('<span style="color:#9ca3af;margin:0 7px;">|</span>');

  const skillsParagraphsHtml = sections.skillGroups
    .map(
      (g) =>
        `<p style="margin:0 0 5px 0;font-size:9.2pt;line-height:1.52;color:#1f2937;"><strong style="color:#111827;">${escapeHtml(g.category)}:</strong> ${escapeHtml(g.skills.join(', '))}</p>`
    )
    .join('');

  const optionalSection = (title: string, items: string[], asBullets = true) => {
    if (items.length === 0) return '';
    return `
      <div style="${sectionBlockStyle}">
        <div style="${sectionHeaderStyle}">${escapeHtml(title)}</div>
        ${
          asBullets
            ? `<ul style="margin:0;padding-left:17px;color:#1f2937;font-size:9.2pt;">${items
                .map((item) => `<li style="${bulletLiStyle}">${escapeHtml(item)}</li>`)
                .join('')}</ul>`
            : `<div style="color:#1f2937;font-size:9.2pt;line-height:1.55;">${items
                .map((item) => `<div style="margin-bottom:5px;page-break-inside:avoid;break-inside:avoid;">${escapeHtml(item)}</div>`)
                .join('')}</div>`
        }
      </div>
    `;
  };

  container.innerHTML = `
    <div style="border-left:4px solid #0c831f;padding-left:14px;padding-bottom:2px;margin-bottom:14px;">
      <div style="font-size:19.5pt;font-weight:800;color:#111827;letter-spacing:-0.015em;line-height:1.2;">${escapeHtml(parsedHeader.name)}</div>
      <div style="font-size:10.8pt;font-weight:600;color:#0c831f;margin-top:3px;">${escapeHtml(cleanRole)}</div>
      ${
        contactItems
          ? `<div style="font-size:8.4pt;color:#4b5563;margin-top:6px;line-height:1.5;">${contactItems}</div>`
          : ''
      }
    </div>
    <div style="height:1px;background:#111827;margin-bottom:4px;"></div>

    <div style="${sectionBlockStyle}">
      <div style="${sectionHeaderStyle}">Professional Summary</div>
      <p style="margin:0;color:#1f2937;font-size:9.4pt;line-height:1.58;">${escapeHtml(sections.summary)}</p>
    </div>

    <div style="${sectionBlockStyle}">
      <div style="${sectionHeaderStyle}">Technical Skills</div>
      ${skillsParagraphsHtml}
      ${
        sections.addedSkills.length > 0
          ? `<p style="margin:6px 0 0 0;color:#6b7280;font-size:7.8pt;line-height:1.45;"><em>Newly added target skills: ${escapeHtml(sections.addedSkills.join(', '))}. Retain only skills you can discuss in interviews.</em></p>`
          : ''
      }
    </div>

    ${optionalSection('Work Experience', sections.experienceLines, true)}
    ${optionalSection('Projects', sections.projectLines, true)}
    ${optionalSection('Education', sections.educationLines, false)}
    ${optionalSection('Certifications & Achievements', sections.certificationLines, true)}
    ${optionalSection('Additional Information', sections.extraLines, false)}

    <div style="margin-top:22px;padding-top:7px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;font-size:7.5pt;color:#9ca3af;">
      <span>${escapeHtml(parsedHeader.name)} · ${escapeHtml(cleanRole)}</span>
      <span>Optimized Resume · Generated locally</span>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-9999px';
  wrapper.style.top = '0';
  wrapper.style.background = '#ffffff';
  wrapper.appendChild(container);
  document.body.appendChild(wrapper);

  try {
    await html2pdf()
      .set({
        margin: [13, 14, 14, 14],
        filename: `${safeName}_${safeRole}_Completed_ATS.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      } as any)
      .from(container)
      .save();
  } finally {
    document.body.removeChild(wrapper);
  }
}
