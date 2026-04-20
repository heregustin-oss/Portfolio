import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, Mail } from "lucide-react";
import { SiGithub, SiLinkedin } from "react-icons/si";

interface HeroSectionProps {
  name: string;
  intro: string;
  images: { url: string; alt: string }[];
  email?: string;
  phone?: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
  onDownloadResume?: () => void;
}

export default function HeroSection({
  name,
  intro,
  images,
  email,
  phone: _phone,
  github,
  linkedin,
  twitter: _twitter,
  onDownloadResume,
}: HeroSectionProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section
      id="hero"
      className="min-h-screen flex items-center pt-16 bg-gradient-to-b from-background to-card"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-20 md:py-24 w-full">
        <div className="grid md:grid-cols-5 gap-12 items-center">
          <div className="md:col-span-2 space-y-6">
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold leading-tight" data-testid="text-hero-name">
              {name}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed" data-testid="text-hero-intro">
              {intro}
            </p>

            <div className="flex flex-wrap gap-3">
              {email && (
                <Button asChild data-testid="button-contact-email">
                  <a href={`mailto:${email}`}>
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Me
                  </a>
                </Button>
              )}
              {onDownloadResume && (
                <Button variant="outline" onClick={onDownloadResume} data-testid="button-download-resume">
                  <Download className="w-4 h-4 mr-2" />
                  Download Resume
                </Button>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              {github && (
                <Button variant="ghost" size="icon" asChild data-testid="link-github">
                  <a href={github} target="_blank" rel="noopener noreferrer">
                    <SiGithub className="w-5 h-5" />
                  </a>
                </Button>
              )}
              {linkedin && (
                <Button variant="ghost" size="icon" asChild data-testid="link-linkedin">
                  <a href={linkedin} target="_blank" rel="noopener noreferrer">
                    <SiLinkedin className="w-5 h-5" />
                  </a>
                </Button>
              )}
            </div>
          </div>

          <div className="md:col-span-3 relative">
            <div className="relative aspect-[9/16] max-w-md mx-auto rounded-lg overflow-hidden">
              {images.map((image, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-opacity duration-1000 ${
                    index === currentImageIndex ? "opacity-100" : "opacity-0"
                  }`}
                  data-testid={`img-hero-${index}`}
                >
                  <img
                    src={image.url}
                    alt={image.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
