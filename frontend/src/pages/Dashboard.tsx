import { BookOpen, MessageSquare, Briefcase, Calendar, TrendingUp, Award, Bell, AlertCircle, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { StudentData } from "@/App";
import { RadialBarChart, RadialBar, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface DashboardProps {
  user: {
    id: number;
    role: "student" | "admin";
    loginId: string;
    fullName?: string;
    mobile?: string;
    branch?: string;
    year?: number;
    semester?: number;
  };
}

const cgpaData = [
  { sem: "S1", cgpa: 7.8 }, { sem: "S2", cgpa: 8.0 }, { sem: "S3", cgpa: 8.2 },
  { sem: "S4", cgpa: 8.5 }, { sem: "S5", cgpa: 8.6 }, { sem: "S6", cgpa: 8.72 },
];

const attendanceData = [
  { subject: "OS", value: 92 }, { subject: "DBMS", value: 85 },
  { subject: "CN", value: 78 }, { subject: "SE", value: 90 }, { subject: "ML", value: 95 },
];

const notifications = [
  { type: "alert", msg: "Internal Assessment 2 results published", time: "2h ago" },
  { type: "info", msg: "New internship listing: TCS Digital", time: "5h ago" },
  { type: "success", msg: "Attendance updated for Nov semester", time: "1d ago" },
  { type: "info", msg: "Hackathon registrations open – HackSRM 2024", time: "2d ago" },
];

const quickModules = [
  { label: "Academic Core", path: "/academic", icon: BookOpen, color: "bg-blue-50 text-blue-600 border-blue-100", desc: "Marks, Attendance, CGPA" },
  { label: "Discussion Hub", path: "/discussion", icon: MessageSquare, color: "bg-teal-50 text-teal-600 border-teal-100", desc: "Peer collaboration", badge: "3 new" },
  { label: "Career & Placement", path: "/career", icon: Briefcase, color: "bg-amber-50 text-amber-600 border-amber-100", desc: "Jobs & Internships" },
  { label: "Campus Activities", path: "/activities", icon: Calendar, color: "bg-purple-50 text-purple-600 border-purple-100", desc: "Events & Clubs" },
];

const internalMarks = [
  { subject: "Operating Systems", ia1: 42, ia2: 45, max: 50 },
  { subject: "Database Management", ia1: 38, ia2: 44, max: 50 },
  { subject: "Computer Networks", ia1: 40, ia2: 41, max: 50 },
  { subject: "Software Engineering", ia1: 46, ia2: 47, max: 50 },
  { subject: "Machine Learning", ia1: 44, ia2: 48, max: 50 },
];

const Dashboard = ({ user }: DashboardProps) => {
  const navigate = useNavigate();

  const student: StudentData = {
    name: user.fullName || "Student",
    registerNo: user.loginId,
    department: user.branch || "Unknown",
    semester: user.semester ? `${user.semester}${user.semester === 1 ? 'st' : user.semester === 2 ? 'nd' : user.semester === 3 ? 'rd' : 'th'} Semester` : "Unknown",
    year: user.year ? `${user.year}${user.year === 1 ? 'st' : user.year === 2 ? 'nd' : user.year === 3 ? 'rd' : 'th'} Year` : "Unknown",
    cgpa: 8.72, // Mock
    attendance: 87, // Mock
    photo: "",
  };

  const radialData = [
    { name: "CGPA", value: (student.cgpa / 10) * 100, fill: "hsl(var(--teal))" },
  ];

  const attRadial = [
    { name: "Attendance", value: student.attendance, fill: "hsl(var(--success))" },
  ];

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome banner */}
      <div className="rounded-2xl p-6 text-primary-foreground shadow-elevated relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 -translate-y-1/2 translate-x-1/4" style={{ background: "hsl(var(--teal))" }} />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-primary-foreground/70 text-sm">Welcome back,</p>
            <h1 className="text-2xl font-display font-bold mt-0.5">{student.name}</h1>
            <p className="text-primary-foreground/70 text-sm mt-1">{student.department} · {student.year} · {student.semester}</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-card/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-card/20 text-center">
              <p className="text-2xl font-display font-bold text-primary-foreground">{student.cgpa}</p>
              <p className="text-xs text-primary-foreground/70">CGPA</p>
            </div>
            <div className="bg-card/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-card/20 text-center">
              <p className="text-2xl font-display font-bold text-primary-foreground">{student.attendance}%</p>
              <p className="text-xs text-primary-foreground/70">Attendance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl p-4 shadow-card border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground font-medium">CGPA</p>
            <TrendingUp size={14} className="text-success" />
          </div>
          <p className="text-2xl font-display font-bold text-foreground">{student.cgpa}</p>
          <p className="text-xs text-success mt-1">↑ +0.12 this semester</p>
        </div>
        <div className="bg-card rounded-xl p-4 shadow-card border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground font-medium">Attendance</p>
            <CheckCircle size={14} className="text-teal" />
          </div>
          <p className="text-2xl font-display font-bold text-foreground">{student.attendance}%</p>
          <p className="text-xs text-muted-foreground mt-1">Min required: 75%</p>
        </div>
        <div className="bg-card rounded-xl p-4 shadow-card border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground font-medium">Subjects</p>
            <BookOpen size={14} className="text-info" />
          </div>
          <p className="text-2xl font-display font-bold text-foreground">5</p>
          <p className="text-xs text-muted-foreground mt-1">This semester</p>
        </div>
        <div className="bg-card rounded-xl p-4 shadow-card border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground font-medium">Rank</p>
            <Award size={14} className="text-gold" />
          </div>
          <p className="text-2xl font-display font-bold text-foreground">12</p>
          <p className="text-xs text-muted-foreground mt-1">Out of 60 students</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CGPA trend */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="text-sm font-display font-semibold text-foreground mb-4">CGPA Progress</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={cgpaData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="cgpaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--teal))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--teal))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="sem" tick={{ fontSize: 11 }} />
              <YAxis domain={[7, 9.5]} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(var(--border))" }} />
              <Area type="monotone" dataKey="cgpa" stroke="hsl(var(--teal))" fill="url(#cgpaGrad)" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--teal))" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Attendance radial */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="text-sm font-display font-semibold text-foreground mb-4">Attendance Overview</h3>
          <div className="flex items-center justify-around">
            <div className="relative w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={attRadial} startAngle={90} endAngle={-270}>
                  <RadialBar dataKey="value" cornerRadius={6} background={{ fill: "hsl(var(--muted))" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-display font-bold text-foreground">{student.attendance}%</span>
                <span className="text-[10px] text-muted-foreground">Overall</span>
              </div>
            </div>
            <div className="space-y-2">
              {attendanceData.map((d) => (
                <div key={d.subject} className="flex items-center gap-2">
                  <span className="text-xs w-10 text-muted-foreground font-medium">{d.subject}</span>
                  <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${d.value}%`, background: d.value >= 85 ? "hsl(var(--success))" : d.value >= 75 ? "hsl(var(--warning))" : "hsl(var(--destructive))" }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quick nav */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="text-sm font-display font-semibold text-foreground mb-4">Quick Access</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickModules.map((mod) => (
              <button key={mod.path} onClick={() => navigate(mod.path)}
                className={`p-3 rounded-xl border text-left hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 ${mod.color}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <mod.icon size={16} />
                  {mod.badge && <span className="text-[9px] font-bold bg-current/20 px-1.5 py-0.5 rounded-full">{mod.badge}</span>}
                </div>
                <p className="text-xs font-semibold leading-tight">{mod.label}</p>
                <p className="text-[10px] opacity-70 mt-0.5">{mod.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Internal marks */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="text-sm font-display font-semibold text-foreground mb-4">Internal Marks</h3>
          <div className="space-y-3">
            {internalMarks.map((m) => (
              <div key={m.subject}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground truncate max-w-[120px]">{m.subject}</span>
                  <span className="text-xs font-semibold text-foreground">{m.ia1}/{m.max} · {m.ia2}/{m.max}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(m.ia2 / m.max) * 100}%`, background: "var(--gradient-hero)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-display font-semibold text-foreground">Notifications</h3>
            <span className="text-[10px] bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-semibold">4 new</span>
          </div>
          <div className="space-y-3">
            {notifications.map((n, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className={`mt-0.5 flex-shrink-0 ${n.type === "alert" ? "text-warning" : n.type === "success" ? "text-success" : "text-info"}`}>
                  {n.type === "alert" ? <AlertCircle size={14} /> : n.type === "success" ? <CheckCircle size={14} /> : <Bell size={14} />}
                </div>
                <div>
                  <p className="text-xs text-foreground leading-snug">{n.msg}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
