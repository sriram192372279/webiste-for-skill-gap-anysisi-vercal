import { useState } from 'react';
import { Download, Copy, Layout, BookOpen, Briefcase, GraduationCap, Award, FileText, Bot } from 'lucide-react';
import { useApp } from '../context/AppContext';
// @ts-ignore
import html2pdf from 'html2pdf.js';

export default function ResumeMakerPage() {
  const { user } = useApp();
  
  const [formData, setFormData] = useState({
    name: user?.name || 'John Doe',
    github: 'github.com/username',
    linkedin: 'linkedin.com/in/username',
    email: user?.email || 'email@example.com',
    phone: '+91 9876543210',
    summary: 'Computer Science undergraduate specializing in Artificial Intelligence with a strong interest in Application Development. Experienced in building scalable solutions and passionate about clean UI and efficient performance.',
    education: [
      { id: '1', year: '2023-2027', degree: 'B.E. Computer Science and Engineering', school: 'University Name', score: 'CGPA: 8.5' },
      { id: '2', year: '2022-2023', degree: 'Higher Secondary', school: 'Junior College', score: '96%' }
    ],
    skills: [
      { id: '1', label: 'Languages', value: 'Java, Kotlin, Python, SQL' },
      { id: '2', label: 'Frameworks', value: 'React, Node.js, Jetpack Compose, Tailwind CSS' },
      { id: '3', label: 'Databases', value: 'Firebase, PostgreSQL, MongoDB' },
      { id: '4', label: 'Tools', value: 'Git, GitHub, VS Code, Docker' }
    ],
    projects: [
      { id: '1', title: 'AI Resume Analyzer', tech: 'React, TypeScript, Firebase', desc: 'Developed a web application using React and Firebase to analyze resumes and identify missing skills. Implemented AI-based recommendations and ATS scoring.' },
      { id: '2', title: 'E-Commerce Platform', tech: 'Node.js, Express, MongoDB', desc: 'Built a full-stack e-commerce platform with user authentication, product management, and secure payment integration.' }
    ],
    internships: [
      { id: '1', company: 'Tech Solutions Inc.', role: 'Software Engineer Intern', desc: 'Developed web applications using React and Node.js. Implemented authentication and real-time database features. Improved application UI and user experience.' }
    ],
    certifications: [
      'AWS Certified Developer Associate',
      'Full Stack Web Development Certification'
    ],
    achievements: [
      'Published multiple open-source projects on GitHub.',
      'Won 1st place in University Hackathon 2024.'
    ]
  });

  const [activeTab, setActiveTab] = useState<'details' | 'preview'>('details');
  const [showImportModal, setShowImportModal] = useState(false);
  const [latexInput, setLatexInput] = useState('');

  const parseLatex = (latex: string) => {
    if (!latex.trim()) {
      alert("Please paste some LaTeX code first.");
      return;
    }
    
    try {
      const data = { ...formData };

      // Name parser
      const nameMatch = latex.match(/\{\\Huge\s+\\textbf\{([^}]+)\}\}/) || latex.match(/\\textbf\{([^}]+)\}/);
      if (nameMatch) data.name = nameMatch[1].trim();

      // Socials
      const githubMatch = latex.match(/github\.com\/[^\s}]+/);
      if (githubMatch) data.github = githubMatch[0].trim();

      const linkedinMatch = latex.match(/linkedin\.com\/in\/[^\s}]+/);
      if (linkedinMatch) data.linkedin = linkedinMatch[0].trim();

      const emailMatch = latex.match(/mailto:([^\s}]+)/) || latex.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (emailMatch) data.email = emailMatch[1] ? emailMatch[1].trim() : emailMatch[0].trim();

      const phoneMatch = latex.match(/\\faMobile\\\s+([^\n\\|]+)/) || latex.match(/📱\s*([^\s|]+)/);
      if (phoneMatch) data.phone = phoneMatch[1].trim();

      // Section extractor
      const getSectionContent = (secName: string) => {
        const regex = new RegExp(`\\\\section\\{${secName}\\}([\\s\\S]*?)(?=\\\\section|\\\\vfill|\\\\end\\{document\\}|$)`);
        const match = latex.match(regex);
        return match ? match[1].trim() : '';
      };

      // Summary
      const summaryContent = getSectionContent('Summary');
      if (summaryContent) {
        data.summary = summaryContent.replace(/\\vspace\{[^}]+\}/g, '').trim();
      }

      // Education
      const eduContent = getSectionContent('Education');
      if (eduContent) {
        const lines = eduContent.split('\n').map(l => l.trim()).filter(Boolean);
        const parsedEdu = [];
        let i = 0;
        while (i < lines.length) {
          const line = lines[i];
          const nextLine = lines[i+1] || '';
          
          const yearMatch = line.match(/^([^\s&]+)\s*&\s*\\textbf\{([^}]+)\}/);
          if (yearMatch) {
            const year = yearMatch[1].trim();
            const degree = yearMatch[2].trim();
            
            let school = '';
            let score = '';
            
            const schoolScoreMatch = nextLine.match(/&\s*([^\hfill\\]+)\s*(?:\\hfill\s*([^\\]+))?/);
            if (schoolScoreMatch) {
              school = schoolScoreMatch[1].trim();
              score = schoolScoreMatch[2] ? schoolScoreMatch[2].replace(/\\\[\d+pt\]/, '').trim() : '';
              i += 2;
            } else {
              i += 1;
            }
            
            parsedEdu.push({ id: String(parsedEdu.length + 1), year, degree, school, score });
          } else {
            i++;
          }
        }
        if (parsedEdu.length > 0) {
          data.education = parsedEdu;
        }
      }

      // Technical Skills
      const skillsContent = getSectionContent('Technical Skills');
      if (skillsContent) {
        const lines = skillsContent.split('\n').map(l => l.trim()).filter(Boolean);
        const parsedSkills: { id: string; label: string; value: string }[] = [];
        lines.forEach((line, idx) => {
          if (line.includes('&')) {
            const match = line.match(/^([^&]+)\s*&\s*([^\\&]+)/);
            if (match) {
              parsedSkills.push({
                id: String(idx + 1),
                label: match[1].trim(),
                value: match[2].replace(/\\\\$/, '').trim()
              });
            }
          }
        });
        if (parsedSkills.length > 0) {
          data.skills = parsedSkills;
        }
      }

      // Projects
      const projContent = getSectionContent('Projects');
      if (projContent) {
        const projBlocks = projContent.split(/(?=\\textbf\{[^}]+\}\s*\|\s*\\textit\{[^}]+\})/);
        const parsedProj = projBlocks.map((block, idx) => {
          const headerMatch = block.match(/\\textbf\{([^}]+)\}\s*\|\s*\\textit\{([^}]+)\}/);
          if (headerMatch) {
            const title = headerMatch[1].trim();
            const tech = headerMatch[2].trim();
            const desc = block.replace(/\\textbf\{[^}]+\}\s*\|\s*\\textit\{[^}]+\}/, '').replace(/\\vspace\{[^}]+\}/g, '').trim();
            return { id: String(idx + 1), title, tech, desc };
          }
          return null;
        }).filter(Boolean) as any[];
        
        if (parsedProj.length > 0) data.projects = parsedProj;
      }

      // Experience
      const expContent = getSectionContent('Experience');
      if (expContent) {
        const expBlocks = expContent.split(/(?=\\textbf\{[^}]+\}\s*\\hfill\s*[^\n]+)/);
        const parsedExp = expBlocks.map((block, idx) => {
          const headerMatch = block.match(/\\textbf\{([^}]+)\}\s*\\hfill\s*([^\n]+)/);
          if (headerMatch) {
            const company = headerMatch[1].trim();
            const role = headerMatch[2].replace(/\\$/, '').trim();
            const items = block.match(/\\item\s*([^\n]+)/g);
            const desc = items ? items.map(it => it.replace(/\\item\s*/, '').trim()).join('. ') : '';
            return { id: String(idx + 1), company, role, desc };
          }
          return null;
        }).filter(Boolean) as any[];
        
        if (parsedExp.length > 0) data.internships = parsedExp;
      }

      // Certifications
      const certContent = getSectionContent('Certifications');
      if (certContent) {
        const items = certContent.match(/\\item\s*([^\n]+)/g);
        if (items) data.certifications = items.map(it => it.replace(/\\item\s*/, '').trim());
      }

      // Achievements
      const achContent = getSectionContent('Achievements');
      if (achContent) {
        const items = achContent.match(/\\item\s*([^\n]+)/g);
        if (items) data.achievements = items.map(it => it.replace(/\\item\s*/, '').trim());
      }

      setFormData(data);
      alert("LaTeX parsed successfully! The form has been updated.");
    } catch (e) {
      console.error(e);
      alert("Error parsing LaTeX. Please make sure the code matches the standard template.");
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateArrayItem = (arrayName: string, id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: (prev[arrayName as keyof typeof prev] as any[]).map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const generateLatex = () => {
    return `\\documentclass[a4paper,12pt]{article}
\\usepackage{url}
\\usepackage{parskip}
\\RequirePackage{color}
\\RequirePackage{graphicx}
\\usepackage[usenames,dvipsnames]{xcolor}
\\usepackage[scale=0.9]{geometry}
\\usepackage{tabularx}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage{hyperref}
\\usepackage{fontawesome5}

\\definecolor{linkcolour}{rgb}{0,0.2,0.6}
\\hypersetup{colorlinks,breaklinks,urlcolor=linkcolour,linkcolor=linkcolour}

\\titleformat{\\section}{\\Large\\scshape\\raggedright}{}{0em}{}[\\titlerule]
\\titlespacing{\\section}{0pt}{8pt}{6pt}

\\pagestyle{empty}

\\begin{document}

%-----------------------------------
% NAME
%-----------------------------------
\\begin{center}
{\\Huge \\textbf{${formData.name}}}\\\\[6pt]

\\faGithub\\ \\href{https://${formData.github}}{${formData.github}}
\\quad | \\quad
\\faLinkedin\\ \\href{https://${formData.linkedin}}{${formData.linkedin}}
\\quad | \\quad
\\faEnvelope\\ \\href{mailto:${formData.email}}{${formData.email}}
\\quad | \\quad
\\faMobile\\ ${formData.phone}
\\end{center}

%-----------------------------------
% SUMMARY
%-----------------------------------
\\section{Summary}
${formData.summary}

%-----------------------------------
% EDUCATION
%-----------------------------------
\\section{Education}
\\begin{tabularx}{\\linewidth}{@{}lX@{}}
${formData.education.map(edu => `${edu.year} & \\textbf{${edu.degree}}\\\\ & ${edu.school} \\hfill ${edu.score} \\\\[4pt]`).join('\n')}
\\end{tabularx}

%-----------------------------------
% TECHNICAL SKILLS
%-----------------------------------
\\section{Technical Skills}
\\begin{tabularx}{\\linewidth}{@{}lX@{}}
${formData.skills.map((s, idx) => `${s.label} & ${s.value}${idx < formData.skills.length - 1 ? ' \\\\' : ''}`).join('\n')}
\\end{tabularx}

%-----------------------------------
% PROJECTS
%-----------------------------------
\\section{Projects}
${formData.projects.map(proj => `\\textbf{${proj.title}} | \\textit{${proj.tech}}\n\n${proj.desc}\n\\vspace{5pt}`).join('\n')}

%-----------------------------------
% INTERNSHIPS / EXPERIENCE
%-----------------------------------
\\section{Experience}
${formData.internships.map(exp => `\\textbf{${exp.company}} \\hfill ${exp.role}\n\\begin{itemize}[noitemsep]\n\\item ${exp.desc.split('. ').join('.\\n\\item ')}\n\\end{itemize}\n\\vspace{5pt}`).join('\n')}

%-----------------------------------
% CERTIFICATIONS
%-----------------------------------
\\section{Certifications}
\\begin{itemize}[noitemsep]
${formData.certifications.map(cert => `\\item ${cert}`).join('\n')}
\\end{itemize}

%-----------------------------------
% ACHIEVEMENTS
%-----------------------------------
\\section{Achievements}
\\begin{itemize}[noitemsep]
${formData.achievements.map(ach => `\\item ${ach}`).join('\n')}
\\end{itemize}

\\vfill
\\end{document}`;
  };

  const handlePrint = () => {
    const element = document.getElementById('resume-preview');
    if (!element) return;
    
    const opt = {
      margin:       0,
      filename:     `${formData.name.replace(/\s+/g, '_')}_Resume.pdf`,
      image:        { type: 'jpeg' as const, quality: 1.0 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  const handleCopyLatex = () => {
    navigator.clipboard.writeText(generateLatex());
    alert('LaTeX code copied to clipboard! You can paste this into Overleaf.');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="section-label w-fit"><FileText size={14} className="mr-1 inline" /> Document Generator</div>
          <h2 className="text-2xl font-display font-bold text-white">LaTeX Resume Builder</h2>
          <p className="text-slate-400 mt-1">Generate ATS-friendly, academic-grade resumes instantly</p>
        </div>
        
        <div className="flex gap-3">
          <button onClick={() => setShowImportModal(true)} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
            <Bot size={16} /> Paste LaTeX
          </button>
          <button onClick={handleCopyLatex} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
            <Copy size={16} /> Copy LaTeX
          </button>
          <button onClick={handlePrint} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-white/10 pb-2 xl:hidden">
        <button onClick={() => setActiveTab('details')} className={`px-4 py-2 text-sm font-medium rounded-lg ${activeTab === 'details' ? 'bg-primary-500/20 text-primary-400' : 'text-slate-400'}`}>Editor</button>
        <button onClick={() => setActiveTab('preview')} className={`px-4 py-2 text-sm font-medium rounded-lg ${activeTab === 'preview' ? 'bg-primary-500/20 text-primary-400' : 'text-slate-400'}`}>Preview</button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Editor Form */}
        <div className={`glass-card p-6 space-y-8 h-[calc(100vh-12rem)] overflow-y-auto custom-scrollbar ${activeTab === 'preview' ? 'hidden xl:block' : 'block'}`}>
          
          {/* Personal Details */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/10 pb-2"><UserIcon /> Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs text-slate-400 block mb-1">Full Name</label><input className="input-field py-2" value={formData.name} onChange={e => handleInputChange('name', e.target.value)} /></div>
              <div><label className="text-xs text-slate-400 block mb-1">Email</label><input className="input-field py-2" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} /></div>
              <div><label className="text-xs text-slate-400 block mb-1">Phone</label><input className="input-field py-2" value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} /></div>
              <div><label className="text-xs text-slate-400 block mb-1">LinkedIn</label><input className="input-field py-2" value={formData.linkedin} onChange={e => handleInputChange('linkedin', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className="text-xs text-slate-400 block mb-1">GitHub</label><input className="input-field py-2" value={formData.github} onChange={e => handleInputChange('github', e.target.value)} /></div>
            </div>
          </section>

          {/* Summary */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/10 pb-2"><BookOpen size={18} /> Professional Summary</h3>
            <textarea className="input-field min-h-[100px] py-2 resize-none" value={formData.summary} onChange={e => handleInputChange('summary', e.target.value)} />
          </section>

          {/* Education */}
          <section className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><GraduationCap size={18} /> Education</h3>
              <button 
                onClick={() => setFormData(p => ({ ...p, education: [...p.education, { id: String(Date.now()), year: '', degree: 'New Degree/Course', school: '', score: '' }] }))}
                className="text-xs text-primary-400 hover:text-primary-300 font-medium bg-primary-500/10 px-2.5 py-1 rounded"
              >
                + Add Education
              </button>
            </div>
            {formData.education.map((edu, i) => (
              <div key={edu.id} className="p-4 rounded-xl bg-white/5 space-y-3 relative">
                <button 
                  onClick={() => setFormData(p => ({ ...p, education: p.education.filter(item => item.id !== edu.id) }))}
                  className="absolute top-4 right-4 text-red-400 hover:text-red-300 text-xs font-semibold"
                >
                  Delete
                </button>
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <div><label className="text-xs text-slate-400 block mb-1">Degree/Course</label><input className="input-field py-1.5 text-sm" value={edu.degree} onChange={e => updateArrayItem('education', edu.id, 'degree', e.target.value)} /></div>
                  <div><label className="text-xs text-slate-400 block mb-1">Institution</label><input className="input-field py-1.5 text-sm" value={edu.school} onChange={e => updateArrayItem('education', edu.id, 'school', e.target.value)} /></div>
                  <div><label className="text-xs text-slate-400 block mb-1">Year</label><input className="input-field py-1.5 text-sm" value={edu.year} onChange={e => updateArrayItem('education', edu.id, 'year', e.target.value)} /></div>
                  <div><label className="text-xs text-slate-400 block mb-1">Score/CGPA</label><input className="input-field py-1.5 text-sm" value={edu.score} onChange={e => updateArrayItem('education', edu.id, 'score', e.target.value)} /></div>
                </div>
              </div>
            ))}
          </section>

          {/* Skills */}
          <section className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Layout size={18} /> Technical Skills</h3>
              <button 
                onClick={() => setFormData(p => ({ ...p, skills: [...p.skills, { id: String(Date.now()), label: 'New Category', value: '' }] }))}
                className="text-xs text-primary-400 hover:text-primary-300 font-medium bg-primary-500/10 px-2.5 py-1 rounded"
              >
                + Add Category
              </button>
            </div>
            <div className="space-y-3">
              {formData.skills.map((s, idx) => (
                <div key={s.id} className="flex gap-3 items-end bg-white/5 p-3 rounded-xl">
                  <div className="flex-1">
                    <label className="text-xs text-slate-400 block mb-1">Header/Category</label>
                    <input 
                      className="input-field py-1.5 text-sm" 
                      value={s.label} 
                      onChange={e => {
                        const newSkills = [...formData.skills];
                        newSkills[idx] = { ...newSkills[idx], label: e.target.value };
                        setFormData(p => ({ ...p, skills: newSkills }));
                      }} 
                    />
                  </div>
                  <div className="flex-[2]">
                    <label className="text-xs text-slate-400 block mb-1">Skills (comma-separated)</label>
                    <input 
                      className="input-field py-1.5 text-sm" 
                      value={s.value} 
                      onChange={e => {
                        const newSkills = [...formData.skills];
                        newSkills[idx] = { ...newSkills[idx], value: e.target.value };
                        setFormData(p => ({ ...p, skills: newSkills }));
                      }} 
                    />
                  </div>
                  <button 
                    onClick={() => setFormData(p => ({ ...p, skills: p.skills.filter(item => item.id !== s.id) }))}
                    className="text-red-400 hover:text-red-300 text-xs py-2 px-1"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Briefcase size={18} /> Projects</h3>
              <button 
                onClick={() => setFormData(p => ({ ...p, projects: [...p.projects, { id: String(Date.now()), title: 'New Project', tech: '', desc: '' }] }))}
                className="text-xs text-primary-400 hover:text-primary-300 font-medium bg-primary-500/10 px-2.5 py-1 rounded"
              >
                + Add Project
              </button>
            </div>
            {formData.projects.map((proj) => (
              <div key={proj.id} className="p-4 rounded-xl bg-white/5 space-y-3 relative">
                <button 
                  onClick={() => setFormData(p => ({ ...p, projects: p.projects.filter(item => item.id !== proj.id) }))}
                  className="absolute top-4 right-4 text-red-400 hover:text-red-300 text-xs font-semibold"
                >
                  Delete
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                  <div><label className="text-xs text-slate-400 block mb-1">Project Name</label><input className="input-field py-1.5 text-sm" value={proj.title} onChange={e => updateArrayItem('projects', proj.id, 'title', e.target.value)} /></div>
                  <div><label className="text-xs text-slate-400 block mb-1">Tech Stack</label><input className="input-field py-1.5 text-sm" value={proj.tech} onChange={e => updateArrayItem('projects', proj.id, 'tech', e.target.value)} /></div>
                  <div className="sm:col-span-2"><label className="text-xs text-slate-400 block mb-1">Description</label><textarea className="input-field py-1.5 text-sm min-h-[60px]" value={proj.desc} onChange={e => updateArrayItem('projects', proj.id, 'desc', e.target.value)} /></div>
                </div>
              </div>
            ))}
          </section>

          {/* Experience */}
          <section className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Briefcase size={18} /> Experience / Internships</h3>
              <button 
                onClick={() => setFormData(p => ({ ...p, internships: [...p.internships, { id: String(Date.now()), company: 'New Company', role: '', desc: '' }] }))}
                className="text-xs text-primary-400 hover:text-primary-300 font-medium bg-primary-500/10 px-2.5 py-1 rounded"
              >
                + Add Experience
              </button>
            </div>
            {formData.internships.map((exp) => (
              <div key={exp.id} className="p-4 rounded-xl bg-white/5 space-y-3 relative">
                <button 
                  onClick={() => setFormData(p => ({ ...p, internships: p.internships.filter(item => item.id !== exp.id) }))}
                  className="absolute top-4 right-4 text-red-400 hover:text-red-300 text-xs font-semibold"
                >
                  Delete
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                  <div><label className="text-xs text-slate-400 block mb-1">Company</label><input className="input-field py-1.5 text-sm" value={exp.company} onChange={e => updateArrayItem('internships', exp.id, 'company', e.target.value)} /></div>
                  <div><label className="text-xs text-slate-400 block mb-1">Role</label><input className="input-field py-1.5 text-sm" value={exp.role} onChange={e => updateArrayItem('internships', exp.id, 'role', e.target.value)} /></div>
                  <div className="sm:col-span-2"><label className="text-xs text-slate-400 block mb-1">Description (period separated)</label><textarea className="input-field py-1.5 text-sm min-h-[60px]" value={exp.desc} onChange={e => updateArrayItem('internships', exp.id, 'desc', e.target.value)} /></div>
                </div>
              </div>
            ))}
          </section>

          {/* Certifications */}
          <section className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Award size={18} /> Certifications</h3>
              <button 
                onClick={() => setFormData(p => ({ ...p, certifications: [...p.certifications, 'New Certification'] }))}
                className="text-xs text-primary-400 hover:text-primary-300 font-medium bg-primary-500/10 px-2.5 py-1 rounded"
              >
                + Add Certification
              </button>
            </div>
            <div className="space-y-3">
              {formData.certifications.map((cert, idx) => (
                <div key={idx} className="flex gap-3 items-end bg-white/5 p-3 rounded-xl">
                  <div className="flex-1">
                    <label className="text-xs text-slate-400 block mb-1">Certification #{idx + 1}</label>
                    <input 
                      className="input-field py-1.5 text-sm" 
                      value={cert} 
                      onChange={e => {
                        const newCerts = [...formData.certifications];
                        newCerts[idx] = e.target.value;
                        setFormData(p => ({ ...p, certifications: newCerts }));
                      }} 
                    />
                  </div>
                  <button 
                    onClick={() => setFormData(p => ({ ...p, certifications: p.certifications.filter((_, i) => i !== idx) }))}
                    className="text-red-400 hover:text-red-300 text-xs py-2 px-1"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Achievements */}
          <section className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Award size={18} /> Achievements</h3>
              <button 
                onClick={() => setFormData(p => ({ ...p, achievements: [...p.achievements, 'New Achievement'] }))}
                className="text-xs text-primary-400 hover:text-primary-300 font-medium bg-primary-500/10 px-2.5 py-1 rounded"
              >
                + Add Achievement
              </button>
            </div>
            <div className="space-y-3">
              {formData.achievements.map((ach, idx) => (
                <div key={idx} className="flex gap-3 items-end bg-white/5 p-3 rounded-xl">
                  <div className="flex-1">
                    <label className="text-xs text-slate-400 block mb-1">Achievement #{idx + 1}</label>
                    <input 
                      className="input-field py-1.5 text-sm" 
                      value={ach} 
                      onChange={e => {
                        const newAch = [...formData.achievements];
                        newAch[idx] = e.target.value;
                        setFormData(p => ({ ...p, achievements: newAch }));
                      }} 
                    />
                  </div>
                  <button 
                    onClick={() => setFormData(p => ({ ...p, achievements: p.achievements.filter((_, i) => i !== idx) }))}
                    className="text-red-400 hover:text-red-300 text-xs py-2 px-1"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Live Preview (A4 Aspect Ratio) */}
        <div className={`flex justify-center ${activeTab === 'details' ? 'hidden xl:flex' : 'flex'}`}>
          {/* We wrap the preview in a container that scales down on smaller screens but prints at full size */}
          <div className="relative w-full max-w-[800px] overflow-x-auto print:overflow-visible">
            
            <div id="resume-preview" className="bg-white text-black p-10 shadow-2xl mx-auto print:shadow-none print:p-0 print:m-0" 
                 style={{ minHeight: '297mm', minWidth: '210mm', fontFamily: '"Times New Roman", Times, serif', fontSize: '11pt', lineHeight: 1.4 }}>
              
              {/* Header */}
              <div className="text-center mb-6">
                <h1 className="text-3xl font-bold mb-2 uppercase tracking-wide">{formData.name}</h1>
                <div className="text-sm flex flex-wrap justify-center items-center gap-x-2 gap-y-1">
                  {formData.github && <span><span className="mr-1">🔗</span>{formData.github}</span>}
                  {formData.github && formData.linkedin && <span className="text-gray-400">|</span>}
                  {formData.linkedin && <span><span className="mr-1">in</span>{formData.linkedin}</span>}
                  {formData.linkedin && formData.email && <span className="text-gray-400">|</span>}
                  {formData.email && <span><span className="mr-1">✉</span>{formData.email}</span>}
                  {formData.email && formData.phone && <span className="text-gray-400">|</span>}
                  {formData.phone && <span><span className="mr-1">📱</span>{formData.phone}</span>}
                </div>
              </div>

              {/* Summary */}
              {formData.summary && (
                <div className="mb-4">
                  <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Summary</h2>
                  <p className="text-justify">{formData.summary}</p>
                </div>
              )}

              {/* Education */}
              <div className="mb-4">
                <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Education</h2>
                <div className="space-y-2">
                  {formData.education.map(edu => (
                    <div key={edu.id} className="flex justify-between items-start">
                      <div className="w-[120px] shrink-0 font-medium">{edu.year}</div>
                      <div className="flex-1 ml-4">
                        <div className="font-bold">{edu.degree}</div>
                        <div className="flex justify-between">
                          <span>{edu.school}</span>
                          <span className="font-medium text-right">{edu.score}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Skills */}
              {formData.skills.length > 0 && (
                <div className="mb-4">
                  <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Technical Skills</h2>
                  <div className="space-y-1">
                    {formData.skills.map(s => s.value && (
                      <div key={s.id} className="flex">
                        <div className="w-[120px] shrink-0 font-medium">{s.label}</div>
                        <div className="flex-1 ml-4">{s.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              <div className="mb-4">
                <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Projects</h2>
                <div className="space-y-3">
                  {formData.projects.map(proj => (
                    <div key={proj.id}>
                      <div className="font-bold">{proj.title} <span className="font-normal italic">| {proj.tech}</span></div>
                      <p className="mt-1 text-justify">{proj.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Internships/Experience */}
              <div className="mb-4">
                <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Experience</h2>
                <div className="space-y-3">
                  {formData.internships.map(exp => (
                    <div key={exp.id}>
                      <div className="flex justify-between font-bold">
                        <span>{exp.company}</span>
                        <span className="font-normal">{exp.role}</span>
                      </div>
                      <ul className="list-disc pl-5 mt-1 space-y-0.5 text-justify">
                        {exp.desc.split('. ').filter(Boolean).map((bullet, idx) => (
                          <li key={idx}>{bullet.endsWith('.') ? bullet : bullet + '.'}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              {formData.certifications.length > 0 && (
                <div className="mb-4">
                  <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Certifications</h2>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {formData.certifications.map((cert, idx) => (
                      <li key={idx}>{cert}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Achievements */}
              {formData.achievements.length > 0 && (
                <div className="mb-4">
                  <h2 className="text-lg font-bold uppercase border-b border-black mb-3 pb-2 tracking-wider">Achievements</h2>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {formData.achievements.map((ach, idx) => (
                      <li key={idx}>{ach}</li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          </div>
        </div>

      </div>

      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-2xl p-6 space-y-4 animate-scale-in" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText size={18} className="text-primary-400" />
                Paste LaTeX Resume Code
              </h3>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-white text-sm">✕</button>
            </div>
            
            <p className="text-xs text-slate-400">
              Paste your LaTeX resume code below. The builder will attempt to parse it and update the details.
            </p>
            
            <textarea
              className="input-field min-h-[300px] font-mono text-xs p-3 w-full bg-slate-950/80 border-slate-800"
              placeholder="\documentclass[a4paper,12pt]{article}..."
              value={latexInput}
              onChange={e => setLatexInput(e.target.value)}
            />
            
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowImportModal(false)} className="btn-secondary py-1.5 px-4 text-xs">
                Cancel
              </button>
              <button 
                onClick={() => {
                  parseLatex(latexInput);
                  setShowImportModal(false);
                }} 
                className="btn-primary py-1.5 px-4 text-xs"
              >
                Parse & Load Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
