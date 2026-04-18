import { TrendingUp, BookOpen, BarChart2, Clock, Award, AlertTriangle } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  BarChart, Bar, Cell, Legend
} from "recharts";

const cgpaSemData = [
  { sem: "Sem 1", cgpa: 7.8, credits: 22 }, { sem: "Sem 2", cgpa: 8.0, credits: 22 },
  { sem: "Sem 3", cgpa: 8.2, credits: 24 }, { sem: "Sem 4", cgpa: 8.5, credits: 24 },
  { sem: "Sem 5", cgpa: 8.6, credits: 26 }, { sem: "Sem 6", cgpa: 8.72, credits: 26 },
];

const subjectMarks = [
  { subject: "OS", ia1: 42, ia2: 45, ese: 76 },
  { subject: "DBMS", ia1: 38, ia2: 44, ese: 72 },
  { subject: "CN", ia1: 40, ia2: 41, ese: 68 },
  { subject: "SE", ia1: 46, ia2: 47, ese: 80 },
  { subject: "ML", ia1: 44, ia2: 48, ese: 85 },
];

const attendanceDetail = [
  { subject: "Operating Systems", total: 48, attended: 44, percent: 92, faculty: "Dr. R. Kumar" },
  { subject: "Database Management", total: 52, attended: 44, percent: 85, faculty: "Prof. S. Raj" },
  { subject: "Computer Networks", total: 46, attended: 36, percent: 78, faculty: "Dr. A. Meena" },
  { subject: "Software Engineering", total: 40, attended: 36, percent: 90, faculty: "Prof. V. Suresh" },
  { subject: "Machine Learning", total: 44, attended: 42, percent: 95, faculty: "Dr. P. Nair" },
];

const AcademicCore = () => {
  const overallCGPA = 8.72;
  const semCredits = cgpaSemData.reduce((a, b) => a + b.credits, 0);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-display font-bold text-foreground">Academic Core</h1>
        <p className="text-sm text-muted-foreground">Track your academic performance across all semesters</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Overall CGPA", value: overallCGPA, icon: TrendingUp, color: "text-teal", bg: "bg-teal-50 border-teal-100" },
          { label: "Total Credits", value: semCredits, icon: Award, color: "text-info", bg: "bg-blue-50 border-blue-100" },
          { label: "Avg Attendance", value: "88%", icon: Clock, color: "text-success", bg: "bg-green-50 border-green-100" },
          { label: "Current Semester", value: "6th", icon: BookOpen, color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
        ].map((c) => (
          <div key={c.label} className={`bg-card rounded-xl p-4 shadow-card border ${c.bg}`}>
            <div className={`mb-2 ${c.color}`}><c.icon size={18} /></div>
            <p className="text-2xl font-display font-bold text-foreground">{c.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CGPA trend */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp size={15} className="text-teal" /> CGPA Semester Trend
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={cgpaSemData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="cgpaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--teal))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--teal))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="sem" tick={{ fontSize: 10 }} />
              <YAxis domain={[7, 9.5]} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Area type="monotone" dataKey="cgpa" stroke="hsl(var(--teal))" fill="url(#cgpaFill)" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--teal))" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Internal marks bar */}
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <BarChart2 size={15} className="text-primary" /> Internal Marks Overview
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={subjectMarks} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={12}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="subject" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 50]} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="ia1" name="IA-1" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
              <Bar dataKey="ia2" name="IA-2" fill="hsl(var(--teal))" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Attendance table */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <Clock size={15} className="text-info" /> Subject-wise Attendance
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground">Subject</th>
                <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground">Faculty</th>
                <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground">Attended</th>
                <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground">Total</th>
                <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground">%</th>
                <th className="text-left py-2 pl-3 text-xs font-semibold text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {attendanceDetail.map((row) => (
                <tr key={row.subject} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 pr-4 text-xs font-medium text-foreground">{row.subject}</td>
                  <td className="py-3 px-3 text-xs text-muted-foreground text-center">{row.faculty}</td>
                  <td className="py-3 px-3 text-xs text-center font-semibold text-foreground">{row.attended}</td>
                  <td className="py-3 px-3 text-xs text-center text-muted-foreground">{row.total}</td>
                  <td className="py-3 px-3 text-center">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      row.percent >= 85 ? "bg-green-100 text-green-700" :
                      row.percent >= 75 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                    }`}>{row.percent}%</span>
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center gap-1.5">
                      {row.percent < 75 ? (
                        <><AlertTriangle size={12} className="text-destructive" /><span className="text-xs text-destructive">Below Min</span></>
                      ) : row.percent < 85 ? (
                        <span className="text-xs text-warning">Caution</span>
                      ) : (
                        <span className="text-xs text-success">Good</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Marks detail */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4">Detailed Marks Sheet — 6th Semester</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Subject", "IA-1 (50)", "IA-2 (50)", "ESE (100)", "Total (200)", "Grade"].map((h) => (
                  <th key={h} className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground first:text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subjectMarks.map((m) => {
                const total = m.ia1 + m.ia2 + m.ese;
                const pct = (total / 200) * 100;
                const grade = pct >= 90 ? "S" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : "D";
                return (
                  <tr key={m.subject} className="hover:bg-muted/30">
                    <td className="py-3 px-3 text-xs font-medium text-foreground">{m.subject}</td>
                    <td className="py-3 px-3 text-xs text-center text-foreground">{m.ia1}</td>
                    <td className="py-3 px-3 text-xs text-center text-foreground">{m.ia2}</td>
                    <td className="py-3 px-3 text-xs text-center text-foreground">{m.ese}</td>
                    <td className="py-3 px-3 text-xs text-center font-semibold text-foreground">{total}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-xs font-bold w-7 h-7 rounded-full inline-flex items-center justify-center ${
                        grade === "S" ? "bg-teal/10 text-teal" :
                        grade === "A" ? "bg-blue-100 text-blue-700" :
                        grade === "B" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                      }`}>{grade}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AcademicCore;
