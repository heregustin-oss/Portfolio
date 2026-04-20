import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone } from "lucide-react";
import { SiGithub, SiLinkedin, SiX } from "react-icons/si";

interface ContactSectionProps {
  email: string;
  phone?: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
}

export default function ContactSection({ email, phone, github, linkedin, twitter }: ContactSectionProps) {
  return (
    <section id="contact" className="py-20 md:py-24 bg-card">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <h2 className="text-4xl md:text-5xl font-semibold mb-12" data-testid="heading-contact">
          Get In Touch
        </h2>
        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <p className="text-lg text-muted-foreground">
              I'm always open to discussing new projects, creative ideas, or opportunities to be part of your visions.
            </p>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <Mail className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <a
                        href={`mailto:${email}`}
                        className="text-lg font-medium hover-elevate px-2 py-1 rounded-md"
                        data-testid="link-contact-email"
                      >
                        {email}
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {phone && (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <Phone className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <a
                          href={`tel:${phone}`}
                          className="text-lg font-medium hover-elevate px-2 py-1 rounded-md"
                          data-testid="link-contact-phone"
                        >
                          {phone}
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-semibold mb-6">Connect With Me</h3>
            <div className="grid grid-cols-1 gap-4">
              {github && (
                <Button variant="outline" asChild className="justify-start h-auto py-4" data-testid="button-github">
                  <a href={github} target="_blank" rel="noopener noreferrer">
                    <SiGithub className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <p className="font-semibold">GitHub</p>
                      <p className="text-sm text-muted-foreground">{github.replace("https://", "")}</p>
                    </div>
                  </a>
                </Button>
              )}
              {linkedin && (
                <Button variant="outline" asChild className="justify-start h-auto py-4" data-testid="button-linkedin">
                  <a href={linkedin} target="_blank" rel="noopener noreferrer">
                    <SiLinkedin className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <p className="font-semibold">LinkedIn</p>
                      <p className="text-sm text-muted-foreground">{linkedin.replace("https://", "")}</p>
                    </div>
                  </a>
                </Button>
              )}
              {twitter && (
                <Button variant="outline" asChild className="justify-start h-auto py-4" data-testid="button-twitter">
                  <a href={twitter} target="_blank" rel="noopener noreferrer">
                    <SiX className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <p className="font-semibold">Twitter</p>
                      <p className="text-sm text-muted-foreground">{twitter.replace("https://", "")}</p>
                    </div>
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
