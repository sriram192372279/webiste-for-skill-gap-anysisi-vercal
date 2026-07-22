import { useMemo } from 'react';
import { BarChart3, TrendingUp, Users, Zap } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useApp } from '../context/AppContext';

export default function AnalyticsPage() {
  const { skillGap, roadmap, resumeScore } = useApp();

  const pieData = useMemo(() => {
    if (!skillGap) return [
      { name: 'Matching', value: 0, color: '#00ff88' },
      { name: 'Missing', value: 100, color: '#ef4444' }
    ];
    return [
      { name: 'Matching', value: skillGap.matchPercentage, color: '#00ff88' },
      { name: 'Missing', value: 100 - skillGap.matchPercentage, color: '#ef4444' }
    ];
  }, [skillGap]);




  const totalSkills = skillGap ? skillGap.matchingSkills.length + skillGap.missingSkills.length : 0;
  const roadmapPct = roadmap ? roadmap.completionPercentage : 0;
  const atsScore = resumeScore ? resumeScore.ats : 0;
  const employability = resumeScore ? resumeScore.employability : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="section-label w-fit">📊 Analytics</div>
        <h2 className="text-2xl font-display font-bold text-white">Career Analytics Dashboard</h2>
        <p className="text-slate-400 mt-1">Comprehensive view of your career intelligence metrics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Skills', value: totalSkills.toString(), icon: Zap, color: 'var(--theme-primary)' },
          { label: 'Roadmap Complete', value: `${roadmapPct}%`, icon: TrendingUp, color: '#00ff88' },
          { label: 'ATS Score', value: `${atsScore}%`, icon: Users, color: 'var(--theme-secondary)' },
          { label: 'Employability', value: `${employability}%`, icon: BarChart3, color: '#ff6b35' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}18` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <p className="text-2xl font-black text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Skill Match Pie */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Skill Distribution</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} opacity={0.85} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(13,20,34,0.95)', border: '1px solid rgba(var(--theme-primary-rgb),0.3)', borderRadius: 8, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                  <span className="text-xs text-slate-400">{d.name}</span>
                  <span className="text-xs font-bold ml-auto" style={{ color: d.color }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>




      </div>
    </div>
  );
}
