import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Calendar } from "lucide-react";

interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

interface EducationSectionProps {
  education: EducationItem[];
}

export default function EducationSection({ education }: EducationSectionProps) {
  return (
    <section id="education" className="py-20 md:py-24 bg-card">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <h2 className="text-4xl md:text-5xl font-semibold mb-12" data-testid="heading-education">
          Education
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {education.map((edu) => (
            <Card key={edu.id} data-testid={`card-education-${edu.id}`}>
              <CardHeader>
                <div className="space-y-3">
                  <CardTitle className="text-2xl" data-testid={`text-edu-degree-${edu.id}`}>
                    {edu.degree}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                    <GraduationCap className="w-5 h-5" />
                    <span data-testid={`text-edu-institution-${edu.id}`}>{edu.institution}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span data-testid={`text-edu-dates-${edu.id}`}>
                      {edu.startDate} - {edu.endDate || "Present"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              {edu.description && (
                <CardContent>
                  <p className="text-muted-foreground" data-testid={`text-edu-description-${edu.id}`}>
                    {edu.description}
                  </p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
