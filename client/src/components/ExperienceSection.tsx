import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, MapPin, Calendar } from "lucide-react";

interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description: string;
}

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
}

export default function ExperienceSection({ experiences }: ExperienceSectionProps) {
  return (
    <section id="experience" className="py-20 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <h2 className="text-4xl md:text-5xl font-semibold mb-12" data-testid="heading-experience">
          Experience
        </h2>
        <div className="space-y-6">
          {experiences.map((exp) => (
            <Card key={exp.id} data-testid={`card-experience-${exp.id}`}>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="space-y-2">
                    <CardTitle className="text-2xl" data-testid={`text-exp-position-${exp.id}`}>
                      {exp.position}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                      <Briefcase className="w-5 h-5" />
                      <span data-testid={`text-exp-company-${exp.id}`}>{exp.company}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 text-muted-foreground text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span data-testid={`text-exp-dates-${exp.id}`}>
                        {exp.startDate} - {exp.endDate || "Present"}
                      </span>
                    </div>
                    {exp.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span data-testid={`text-exp-location-${exp.id}`}>{exp.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-line" data-testid={`text-exp-description-${exp.id}`}>
                  {exp.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
