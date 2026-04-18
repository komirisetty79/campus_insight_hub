import { Briefcase, Building, MapPin, Clock, ExternalLink, TrendingUp, Users, Award, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const internships = [
  { company: "TCS Digital", role: "Software Engineering Intern", location: "Chennai", duration: "3 Months", stipend: "₹15,000/mo", deadline: "Dec 15, 2024", tags: ["Python", "Django"], hot: true },
  { company: "Infosys Springboard", role: "Data Science Intern", location: "Bangalore", duration: "6 Months", stipend: "₹18,000/mo", deadline: "Dec 20, 2024", tags: ["ML", "Python"], hot: false },
  { company: "Zoho Corp", role: "Frontend Developer Intern", location: "Chennai", duration: "4 Months", stipend: "₹12,000/mo", deadline: "Jan 5, 2025", tags: ["React", "JS"], hot: true },
  { company: "Freshworks", role: "Backend Engineering Intern", location: "Chennai", duration: "3 Months", stipend: "₹20,000/mo", deadline: "Jan 10, 2025", tags: ["Node.js", "AWS"], hot: false },
];

const placements = [
  { company: "TCS", package: "3.5 LPA", students: 28, year: "2023" },
  { company: "Infosys", package: "4.0 LPA", students: 22, year: "2023" },
  { company: "Wipro", package: "3.8 LPA", students: 18, year: "2023" },
  { company: "Zoho", package: "8.0 LPA", students: 6, year: "2023" },
  { company: "CTS", package: "4.5 LPA", students: 15, year: "2023" },
];

const statsData = [
  { year: "2020", placed: 78 }, { year: "2021", placed: 82 }, { year: "2022", placed: 88 },
  { year: "2023", placed: 91 }, { year: "2024", placed: 94 },
];

const resources = [
  { title: "Aptitude Practice", desc: "Daily mock tests for TCS, Infosys aptitude", icon: "📊" },
  { title: "DSA Sheet", desc: "150 curated problems for placements", icon: "💻" },
  { title: "HR Interview Guide", desc: "Common HR questions & model answers", icon: "🎤" },
  { title: "Resume Builder", desc: "ATS-friendly resume templates", icon: "📄" },
];

const CareerPlacement = () => (
  <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
    <div>
      <h1 className="text-xl font-display font-bold text-foreground">Career & Placement</h1>
      <p className="text-sm text-muted-foreground">Explore opportunities, track placements, and prepare for your career</p>
    </div>

    {/* Stats */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        { label: "Placement Rate", value: "94%", icon: TrendingUp, color: "text-success", bg: "bg-green-50 border-green-100" },
        { label: "Companies Visited", value: "48", icon: Building, color: "text-info", bg: "bg-blue-50 border-blue-100" },
        { label: "Avg Package", value: "5.2 LPA", icon: Award, color: "text-gold", bg: "bg-amber-50 border-amber-100" },
        { label: "Highest Package", value: "22 LPA", icon: Users, color: "text-teal", bg: "bg-teal-50 border-teal-100" },
      ].map((c) => (
        <div key={c.label} className={`bg-card rounded-xl p-4 shadow-card border ${c.bg}`}>
          <div className={`mb-2 ${c.color}`}><c.icon size={18} /></div>
          <p className="text-2xl font-display font-bold text-foreground">{c.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{c.label}</p>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Placement chart */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4">Placement Rate Over Years</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={statsData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="year" tick={{ fontSize: 11 }} />
            <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} formatter={(v) => [`${v}%`, "Placed"]} />
            <Bar dataKey="placed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
              {statsData.map((entry, i) => (
                <Cell key={`cell-${i}`} fill={i === statsData.length - 1 ? "hsl(var(--teal))" : "hsl(var(--primary))"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top recruiters */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4">Top Recruiters 2023-24</h3>
        <div className="space-y-3">
          {placements.map((p) => (
            <div key={p.company} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-primary-foreground flex-shrink-0"
                style={{ background: "var(--gradient-hero)" }}>
                {p.company[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">{p.company}</span>
                  <span className="text-xs font-bold text-teal">{p.package}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(p.students / 30) * 100}%`, background: "var(--gradient-hero)" }} />
                </div>
                <span className="text-[10px] text-muted-foreground">{p.students} students placed</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Internships */}
    <div className="bg-card rounded-xl p-5 shadow-card border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2">
          <Briefcase size={15} className="text-secondary" /> Active Internship Opportunities
        </h3>
        <Badge variant="secondary" className="text-xs">{internships.length} Open</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {internships.map((job) => (
          <div key={job.company + job.role} className="rounded-xl border border-border p-4 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 bg-background">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{job.role}</span>
                  {job.hot && <span className="text-[9px] font-bold bg-destructive/10 text-destructive px-1.5 py-0.5 rounded-full">HOT</span>}
                </div>
                <span className="text-xs text-muted-foreground">{job.company}</span>
              </div>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1 flex-shrink-0">
                Apply <ExternalLink size={10} />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>
              <span className="flex items-center gap-1"><Clock size={11} />{job.duration}</span>
              <span className="font-semibold text-success">{job.stipend}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5 flex-wrap">
                {job.tags.map((t) => <Badge key={t} variant="secondary" className="text-[10px] h-4 px-1.5">{t}</Badge>)}
              </div>
              <span className="text-[10px] text-destructive font-medium">Due: {job.deadline}</span>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Resources */}
    <div className="bg-card rounded-xl p-5 shadow-card border border-border">
      <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
        <BookOpen size={15} className="text-primary" /> Career Guidance Resources
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {resources.map((r) => (
          <button key={r.title} className="p-4 rounded-xl border border-border bg-background hover:bg-muted/50 hover:shadow-md transition-all text-left hover:-translate-y-0.5">
            <div className="text-2xl mb-2">{r.icon}</div>
            <p className="text-xs font-semibold text-foreground">{r.title}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{r.desc}</p>
          </button>
        ))}
      </div>
    </div>
  </div>
);

export default CareerPlacement;
