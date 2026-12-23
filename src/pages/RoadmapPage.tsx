import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Map, Clock, BookOpen, Upload, Target,
  ArrowRight, ChevronDown, ChevronUp, Trophy, Rocket, Brain, Code2,
  Layers, Check
} from 'lucide-react';

const PHASE_CONFIG = [
  {
    phase: 1,
    label: 'Phase 1: Foundations',
    days: 'Day 1 – 30',
    color: '#0ea5e9',
    gradientFrom: '#0ea5e9',
    gradientTo: '#38bdf8',
    icon: Brain,
    tagline: 'Build Core Competency Bedrock',
    description: 'Establish non-negotiable prerequisite skills that form the foundation for every job application.'
  },
  {
    phase: 2,
    label: 'Phase 2: Application',
    days: 'Day 31 – 60',
    color: '#8b5cf6',
    gradientFrom: '#8b5cf6',
    gradientTo: '#a78bfa',
    icon: Code2,
    tagline: 'Build Real Projects & Applied Skills',
    description: 'Apply foundational knowledge to build production-quality portfolio projects that prove your capability.'
  },
  {
    phase: 3,
    label: 'Phase 3: Market Ready',
    days: 'Day 61 – 90',
    color: '#10b981',
    gradientFrom: '#10b981',
    gradientTo: '#34d399',
    icon: Rocket,
    tagline: 'Interview Prep & Job Applications',
    description: 'Sharpen interview skills, finalize your resume & portfolio, and actively apply to target companies.'
  }
];

function TaskCard({ task, index, phaseColor, updateRoadmapTask }: {
  task: any; index: number; phaseColor: string; updateRoadmapTask: (id: string, completed: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(index === 0);

  return (
    <div className={`relative pl-10 pb-6 group ${index === 0 ? 'pt-2' : 'pt-0'}`}>
      {/* Vertical Timeline Line */}
      <div 
        className="absolute left-4 top-0 bottom-0 w-0.5 rounded-full"
        style={{ background: `linear-gradient(180deg, ${phaseColor}40, ${phaseColor}10)` }}
      />

      {/* Timeline Node / Checkbox */}
      <button
        onClick={() => updateRoadmapTask(task.id, !task.completed)}
        className={`absolute left-1.5 top-2.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 z-10 ${
          task.completed 
            ? 'border-green-400 bg-green-400 shadow-glow-green scale-110' 
            : 'border-slate-600 bg-slate-900 hover:border-current group-hover:scale-110'
        }`}
        style={{ borderColor: task.completed ? undefined : phaseColor }}
      >
        {task.completed && <Check size={11} className="text-slate-950 font-bold" strokeWidth={3} />}
      </button>

      {/* Task Card Body */}
      <div className={`rounded-xl border transition-all duration-300 overflow-hidden ${
        task.completed 
          ? 'bg-green-500/5 border-green-500/25' 
          : 'glass-card border-white/10 hover:border-white/20'
      }`}>
        <div 
          className="p-4 flex items-start justify-between cursor-pointer gap-3"
          onClick={() => setExpanded(e => !e)}
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={`text-sm font-bold ${task.completed ? 'text-slate-500 line-through' : 'text-white'}`}>
                {task.title}
              </h4>
              {task.completed && (
                <span className="text-[9px] font-black text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/30 uppercase tracking-wider">
                  Completed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 line-clamp-1">{task.description}</p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
              <Clock size={11} />{task.estimatedHours}h
            </span>
            {expanded ? <ChevronUp size={15} className="text-slate-500" /> : <ChevronDown size={15} className="text-slate-500" />}
          </div>
        </div>

        {expanded && !task.completed && (
          <div className="border-t border-white/10 p-4 space-y-4">
            {/* Sub-Topics */}
            {task.subTopics && task.subTopics.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers size={11} style={{ color: phaseColor }} /> Key Learning Topics
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {task.subTopics.map((sub: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 p-2 rounded-lg bg-white/5">
                      <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: phaseColor }} />
                      {sub}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resources */}
            {task.resources && task.resources.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen size={11} style={{ color: phaseColor }} /> Recommended Resources
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {task.resources.map((r: string) => (
                    <span key={r} className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full font-semibold"
                      style={{ background: `${phaseColor}15`, color: phaseColor, border: `1px solid ${phaseColor}30` }}>
                      <BookOpen size={9} />{r}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action CTA */}
            <button
              onClick={() => updateRoadmapTask(task.id, true)}
              className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:opacity-80"
              style={{ background: `${phaseColor}20`, color: phaseColor, border: `1px solid ${phaseColor}40` }}
            >
              <Check size={14} /> Mark as Completed
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RoadmapPage() {
  const { roadmap, skillGap, setActiveModule, updateRoadmapTask } = useApp();
  const [expandedPhase, setExpandedPhase] = useState<number | null>(1);

  if (!roadmap) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <div className="section-label w-fit"><Map size={14} className="mr-1 inline text-primary-400" /> Adaptive Learning Engine</div>
          <h2 className="text-2xl font-display font-bold text-white">90-Day Personalized Learning Roadmap</h2>
          <p className="text-slate-400 mt-1">Auto-generated from your skill gap analysis</p>
        </div>
        <div className="glass-card p-12 text-center flex flex-col items-center gap-5 border-2 border-dashed border-primary-500/25 bg-primary-500/5">
          <div className="w-20 h-20 rounded-2xl bg-primary-500/10 text-primary-400 flex items-center justify-center">
            <Map size={38} />
          </div>
          <div>
            <p className="text-lg font-bold text-white">No Roadmap Generated Yet</p>
            <p className="text-slate-400 text-sm mt-1 max-w-md">Your personalized 90-day learning roadmap is auto-generated from your resume skill gaps. Analyze your resume to unlock it.</p>
          </div>
          <button onClick={() => setActiveModule('resume')} className="btn-primary flex items-center gap-2 font-bold shadow-glow-blue">
            <Upload size={16} /> Analyze Resume to Generate Roadmap
          </button>
        </div>
      </div>
    );
  }

  const completedCount = roadmap.tasks.filter((t: any) => t.completed).length;
  const totalTasks = roadmap.tasks.length;

  // Split tasks into 3 phases
  const phase1 = roadmap.tasks.slice(0, Math.ceil(totalTasks / 3));
  const phase2 = roadmap.tasks.slice(Math.ceil(totalTasks / 3), Math.ceil(totalTasks * 2 / 3));
  const phase3 = roadmap.tasks.slice(Math.ceil(totalTasks * 2 / 3));
  const phaseTaskGroups = [phase1, phase2, phase3];

  const phaseCompletions = phaseTaskGroups.map(g => {
    const done = g.filter((t: any) => t.completed).length;
    return { done, total: g.length, pct: g.length > 0 ? Math.round((done / g.length) * 100) : 0 };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="glass-card p-6 sm:p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="section-label w-fit"><Map size={14} className="mr-1 inline text-primary-400" /> Adaptive Learning Engine</div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
              90-Day <span className="gradient-text">Learning Roadmap</span>
            </h2>
            <p className="text-slate-400 mt-1 text-xs sm:text-sm">
              Personalized learning journey for <span className="text-primary-400 font-bold">{roadmap.role}</span> — structured across 3 phases
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 min-w-[72px]">
              <span className="text-xl font-black gradient-text">{roadmap.completionPercentage}%</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Complete</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 min-w-[72px]">
              <span className="text-xl font-black text-green-400">{completedCount}</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Done</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 min-w-[72px]">
              <span className="text-xl font-black text-amber-400">{totalTasks - completedCount}</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* Master Progress Bar */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-white uppercase tracking-wider">Overall Journey Progress</span>
          <span className="text-xs font-black text-primary-400">{completedCount}/{totalTasks} Tasks · ~{totalTasks * 15}h Total Study</span>
        </div>
        <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/10">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-primary-500 via-purple-400 to-green-400 transition-all duration-700"
            style={{ width: `${roadmap.completionPercentage}%` }}
          />
        </div>
        {/* Phase Milestones */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {PHASE_CONFIG.map((ph, i) => {
            const pc = phaseCompletions[i];
            return (
              <div key={ph.phase} className="text-center space-y-1">
                <div className="text-[10px] font-bold" style={{ color: ph.color }}>{ph.days}</div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pc.pct}%`, background: `linear-gradient(90deg, ${ph.gradientFrom}, ${ph.gradientTo})` }} />
                </div>
                <div className="text-[10px] text-slate-400">{pc.done}/{pc.total} tasks</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Target Missing Skills Panel */}
      {skillGap?.missingSkills && skillGap.missingSkills.length > 0 && (
        <div className="glass-card p-5 border border-red-500/20 bg-red-500/5 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-pulse" />
              <h3 className="text-sm font-bold text-white">Target Missing Skills Bridged in Roadmap</h3>
            </div>
            <span className="text-[11px] font-bold text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
              {skillGap.missingSkills.length} Identified Skill Gaps
            </span>
          </div>
          <p className="text-xs text-slate-400">
            These required skills were absent in your resume audit and have been prioritized into the 90-day learning sprints below:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {skillGap.missingSkills.map((skill, idx) => (
              <span 
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 text-red-300 border border-red-500/30"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Phase Swimlane Roadmap Timeline */}
      <div className="space-y-4">
        {PHASE_CONFIG.map((ph, phaseIdx) => {
          const PhaseIcon = ph.icon;
          const tasks = phaseTaskGroups[phaseIdx];
          const pc = phaseCompletions[phaseIdx];
          const isOpen = expandedPhase === ph.phase;

          return (
            <div key={ph.phase} className="glass-card overflow-hidden border border-white/10">
              {/* Phase Header Banner */}
              <button 
                className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
                onClick={() => setExpandedPhase(isOpen ? null : ph.phase)}
              >
                <div className="flex items-center gap-4">
                  {/* Phase Indicator */}
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${ph.gradientFrom}30, ${ph.gradientTo}20)`, border: `1px solid ${ph.color}40` }}
                  >
                    <PhaseIcon size={24} style={{ color: ph.color }} />
                  </div>

                  <div className="text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: ph.color }}>
                        Phase {ph.phase} · {ph.days}
                      </span>
                      {pc.pct === 100 && (
                        <span className="text-[9px] font-black text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/30 uppercase tracking-wider">
                          ✓ Phase Complete
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white">{ph.label}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 hidden md:block">{ph.tagline}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  {/* Phase Mini Progress Wheel */}
                  <div className="hidden md:flex flex-col items-center gap-0.5">
                    <svg width={44} height={44}>
                      <circle cx={22} cy={22} r={17} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} />
                      <circle cx={22} cy={22} r={17} fill="none" stroke={ph.color} strokeWidth={4}
                        strokeDasharray={2 * Math.PI * 17} strokeDashoffset={2 * Math.PI * 17 * (1 - pc.pct / 100)}
                        strokeLinecap="round" transform="rotate(-90 22 22)" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
                      <text x="50%" y="50%" textAnchor="middle" dy="0.35em" fill="white" fontSize={10} fontWeight="bold">{pc.pct}%</text>
                    </svg>
                  </div>

                  <span className="text-xs text-slate-400 font-medium hidden md:block">{pc.done}/{pc.total}</span>
                  {isOpen ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                </div>
              </button>

              {/* Phase Description Bar */}
              <div className="px-5 py-2 border-t border-white/5 flex items-center gap-3"
                style={{ background: `${ph.color}06` }}>
                <Target size={13} style={{ color: ph.color }} />
                <p className="text-xs text-slate-300">{ph.description}</p>
                <div className="ml-auto flex items-center gap-2">
                  <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pc.pct}%`, background: ph.color }} />
                  </div>
                  <span className="text-[10px] font-bold" style={{ color: ph.color }}>{pc.done}/{pc.total} Done</span>
                </div>
              </div>

              {/* Task Timeline */}
              {isOpen && (
                <div className="p-5 pt-4">
                  {tasks.length > 0 ? (
                    <div>
                      {tasks.map((task: any, i: number) => (
                        <TaskCard 
                          key={task.id} 
                          task={task} 
                          index={i} 
                          phaseColor={ph.color}
                          updateRoadmapTask={updateRoadmapTask}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm text-center py-6">No tasks in this phase yet.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion CTA Banner */}
      {completedCount === totalTasks && totalTasks > 0 && (
        <div className="glass-card p-8 text-center space-y-3 border border-green-500/40 bg-green-500/5 animate-fade-in">
          <Trophy size={48} className="text-amber-400 mx-auto" />
          <h3 className="text-xl font-black text-white">🎉 You've Completed Your 90-Day Roadmap!</h3>
          <p className="text-slate-300 text-sm">You're now fully equipped to apply for <span className="text-primary-400 font-bold">{roadmap.role}</span> positions. Time to land that role!</p>
          <button onClick={() => setActiveModule('companies')} className="btn-primary py-2.5 px-6 text-xs font-bold inline-flex items-center gap-2 shadow-glow-blue">
            <Rocket size={16} /> Explore Target Companies <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
