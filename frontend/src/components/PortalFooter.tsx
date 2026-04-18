import { GraduationCap, Mail, Phone, MapPin, ExternalLink } from "lucide-react";

const PortalFooter = () => (
  <footer className="bg-card border-t border-border mt-8">
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* About */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
              <GraduationCap size={14} className="text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-sm text-foreground">Campus Insight Hub</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            A unified student portal combining academics, collaboration, career opportunities, and campus life in one seamless platform.
          </p>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-sm font-display font-semibold text-foreground mb-3">Contact</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Mail size={13} />
              <span>support@campusinsight.edu</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Phone size={13} />
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin size={13} />
              <span>Campus Road, Education City, TN 600001</span>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h4 className="text-sm font-display font-semibold text-foreground mb-3">Quick Links</h4>
          <div className="space-y-2">
            {["IT Helpdesk", "Library Portal", "Exam Schedule", "Fee Payment"].map((link) => (
              <a key={link} href="#" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-secondary transition-colors">
                <ExternalLink size={11} />
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">© 2024 Campus Insight Hub. All rights reserved.</p>
        <p className="text-xs text-muted-foreground">Version 2.0 | Student Portal System</p>
      </div>
    </div>
  </footer>
);

export default PortalFooter;
