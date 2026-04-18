import { Calendar, Users, Trophy, Heart, ArrowRight, MapPin, Clock, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const clubs = [
  { name: "Coding Club", members: 120, desc: "Weekly DSA sessions, competitive programming contests", emoji: "💻", color: "bg-blue-50 border-blue-100 text-blue-700" },
  { name: "Robotics Club", members: 65, desc: "Hardware projects, Arduino workshops and robot competitions", emoji: "🤖", color: "bg-purple-50 border-purple-100 text-purple-700" },
  { name: "Literary Society", members: 88, desc: "Debates, elocutions, creative writing and poetry", emoji: "📚", color: "bg-amber-50 border-amber-100 text-amber-700" },
  { name: "Photography Club", members: 55, desc: "Campus photo walks, competitions and Photoshop workshops", emoji: "📷", color: "bg-pink-50 border-pink-100 text-pink-700" },
  { name: "NSS Unit", members: 200, desc: "Community service, blood donation camps, tree plantation", emoji: "🌱", color: "bg-green-50 border-green-100 text-green-700" },
  { name: "Sports Committee", members: 150, desc: "Inter-college tournaments, fitness sessions, athletics", emoji: "⚽", color: "bg-orange-50 border-orange-100 text-orange-700" },
];

const events = [
  {
    title: "HackSRM 2024", type: "Hackathon", date: "Dec 18-19, 2024", venue: "Seminar Hall A",
    desc: "36-hour national level hackathon with ₹1L prize pool. Theme: AI for Social Good.",
    tags: ["Tech", "Team Event"], registered: false, spots: "200/300"
  },
  {
    title: "Ideathon 3.0", type: "Competition", date: "Jan 5, 2025", venue: "Innovation Lab",
    desc: "Present your startup ideas to a panel of investors and industry experts.",
    tags: ["Startup", "Innovation"], registered: true, spots: "45/60"
  },
  {
    title: "Cultural Fest – UTSAV", type: "Cultural", date: "Jan 15-17, 2025", venue: "Open Air Theatre",
    desc: "Annual cultural extravaganza with music, dance, drama and art competitions.",
    tags: ["Cultural", "All Depts"], registered: false, spots: "∞"
  },
  {
    title: "Paper Presentation", type: "Academic", date: "Feb 2, 2025", venue: "CSE Seminar Hall",
    desc: "National level paper presentation for final year students. Certificate of participation.",
    tags: ["Research", "CSE"], registered: false, spots: "80/100"
  },
];

const volunteer = [
  { role: "Event Coordinator", event: "UTSAV Cultural Fest", deadline: "Dec 20", slots: 10 },
  { role: "Technical Volunteer", event: "HackSRM 2024", deadline: "Dec 12", slots: 15 },
  { role: "NSS Camp Lead", event: "Blood Donation Drive", deadline: "Dec 18", slots: 5 },
];

const typeColors: Record<string, string> = {
  Hackathon: "bg-blue-100 text-blue-700",
  Competition: "bg-purple-100 text-purple-700",
  Cultural: "bg-pink-100 text-pink-700",
  Academic: "bg-amber-100 text-amber-700",
};

const CampusActivities = () => {
  const [registered, setRegistered] = useState<Record<string, boolean>>({ "Ideathon 3.0": true });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-display font-bold text-foreground">Campus Activities</h1>
        <p className="text-sm text-muted-foreground">Clubs, events, hackathons and volunteer opportunities</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Clubs", value: "18", icon: "🏛️" },
          { label: "Upcoming Events", value: "7", icon: "📅" },
          { label: "Students Active", value: "850+", icon: "👥" },
          { label: "Awards Won", value: "32", icon: "🏆" },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl p-4 shadow-card border border-border text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className="text-xl font-display font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Student Clubs */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <Users size={15} className="text-secondary" /> Student Clubs
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {clubs.map((club) => (
            <div key={club.name} className={`p-4 rounded-xl border ${club.color} hover:shadow-md transition-all hover:-translate-y-0.5 bg-card`}>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="text-2xl">{club.emoji}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{club.name}</p>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1"><Users size={9} />{club.members} members</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{club.desc}</p>
              <button className="mt-3 text-xs font-medium flex items-center gap-1 hover:gap-2 transition-all" style={{ color: "hsl(var(--teal))" }}>
                Join Club <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Events */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <Calendar size={15} className="text-primary" /> Upcoming Events
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {events.map((ev) => (
            <div key={ev.title} className="rounded-xl border border-border p-4 hover:shadow-md transition-all hover:-translate-y-0.5 bg-background">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeColors[ev.type] || "bg-gray-100 text-gray-600"}`}>
                      {ev.type}
                    </span>
                    {ev.registered || registered[ev.title] ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">✓ Registered</span>
                    ) : null}
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">{ev.title}</h4>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{ev.desc}</p>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1"><Calendar size={11} />{ev.date}</span>
                <span className="flex items-center gap-1"><MapPin size={11} />{ev.venue}</span>
                <span className="flex items-center gap-1"><Users size={11} />{ev.spots} spots</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex gap-1.5 flex-wrap">
                  {ev.tags.map((t) => <Badge key={t} variant="secondary" className="text-[10px] h-4 px-1.5">{t}</Badge>)}
                </div>
                {!registered[ev.title] ? (
                  <Button size="sm" className="h-7 text-xs font-semibold gap-1"
                    style={{ background: "var(--gradient-hero)" }}
                    onClick={() => setRegistered((p) => ({ ...p, [ev.title]: true }))}>
                    Register
                  </Button>
                ) : (
                  <button className="text-xs text-destructive hover:underline"
                    onClick={() => setRegistered((p) => ({ ...p, [ev.title]: false }))}>
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Volunteer */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <Heart size={15} className="text-destructive" /> Volunteer Opportunities
        </h3>
        <div className="space-y-3">
          {volunteer.map((v) => (
            <div key={v.role} className="flex items-center gap-4 p-3 rounded-xl bg-background border border-border hover:shadow-sm transition-all">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-teal-light">
                <Trophy size={16} className="text-teal" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{v.role}</p>
                <p className="text-xs text-muted-foreground">{v.event}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-destructive font-medium">Deadline: {v.deadline}</p>
                <p className="text-[10px] text-muted-foreground">{v.slots} slots</p>
              </div>
              <Button size="sm" variant="outline" className="h-7 text-xs flex-shrink-0">Apply</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CampusActivities;
