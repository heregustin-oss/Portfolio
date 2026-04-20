import { SiGithub, SiLinkedin, SiX } from "react-icons/si";

interface FooterProps {
  name: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
}

export default function Footer({ name, github, linkedin, twitter }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <p className="text-muted-foreground" data-testid="text-copyright">
              © {currentYear} {name}. All rights reserved.
            </p>
            <a href="/admin" className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors" data-testid="link-admin">
              Admin
            </a>
          </div>
          <div className="flex gap-4">
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover-elevate p-2 rounded-md transition-colors"
                data-testid="link-footer-github"
              >
                <SiGithub className="w-5 h-5" />
              </a>
            )}
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover-elevate p-2 rounded-md transition-colors"
                data-testid="link-footer-linkedin"
              >
                <SiLinkedin className="w-5 h-5" />
              </a>
            )}
            {twitter && (
              <a
                href={twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover-elevate p-2 rounded-md transition-colors"
                data-testid="link-footer-twitter"
              >
                <SiX className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
