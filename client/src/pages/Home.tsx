import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import ArticlesSection from "@/components/ArticlesSection";
import ExperienceSection from "@/components/ExperienceSection";
import EducationSection from "@/components/EducationSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { generateResumePDF } from "@/lib/resumePdf";
import type { Profile, HeroImage, Article, Skill, Project, Education, Experience } from "@shared/schema";
import profilePhotoFallback from "@assets/generated_images/Professional_profile_headshot_288f0bfd.png";
import heroFallback1 from "@assets/generated_images/Workspace_desk_setup_photo_baf6e1fa.png";
import heroFallback2 from "@assets/generated_images/Professional_working_at_desk_a97a4290.png";
import heroFallback3 from "@assets/generated_images/Tech_workspace_with_monitors_1ce7cb8a.png";

export default function Home() {
  const { data: profile } = useQuery<Profile>({ queryKey: ["/api/profile"] });
  const { data: heroImages = [] } = useQuery<HeroImage[]>({ queryKey: ["/api/hero-images"] });
  const { data: articles = [] } = useQuery<Article[]>({ queryKey: ["/api/articles"] });
  const { data: skills = [] } = useQuery<Skill[]>({ queryKey: ["/api/skills"] });
  const { data: projects = [] } = useQuery<any[]>({ queryKey: ["/api/projects"] });
  const { data: educationData = [] } = useQuery<Education[]>({ queryKey: ["/api/education"] });
  const { data: experienceData = [] } = useQuery<Experience[]>({ queryKey: ["/api/experience"] });

  // Use real hero images or fall back to generated placeholders
  const displayHeroImages = heroImages.length > 0
    ? heroImages.map((img) => ({ url: img.imageUrl, alt: img.altText || "Portfolio image" }))
    : [
        { url: heroFallback1, alt: "Workspace" },
        { url: heroFallback2, alt: "Working" },
        { url: heroFallback3, alt: "Tech setup" },
      ];

  // Use real profile data or defaults
  const displayName = profile?.name || "Mohit Sharma";
  const displayIntro = profile?.intro || "Full-stack developer and designer passionate about creating beautiful, functional web experiences.";
  const displayEmail = profile?.email || "mohit@example.com";
  const displayPhone = profile?.phone || undefined;
  const displayGithub = profile?.github || undefined;
  const displayLinkedin = profile?.linkedin || undefined;
  const displayTwitter = profile?.twitter || undefined;
  const displayProfilePhoto = profile?.profilePhotoUrl || profilePhotoFallback;

  // Use real data or fall back to demo data //todo: remove mock functionality
  const displayArticles = articles.length > 0 ? articles.map((a) => ({
    ...a,
    publishedAt: new Date(a.publishedAt!),
  })) : [];

  const displaySkills = skills.length > 0 ? skills : [
    { id: "1", name: "React", category: "Frontend", proficiency: 90 },
    { id: "2", name: "TypeScript", category: "Frontend", proficiency: 85 },
    { id: "3", name: "Tailwind CSS", category: "Frontend", proficiency: 95 },
    { id: "4", name: "Node.js", category: "Backend", proficiency: 80 },
    { id: "5", name: "PostgreSQL", category: "Backend", proficiency: 75 },
    { id: "6", name: "Figma", category: "Design", proficiency: 80 },
  ];

  const displayProjects = projects.length > 0 ? projects.map((p) => ({
    ...p,
    imageUrl: p.images?.[0]?.imageUrl,
  })) : [];

  const displayEducation = educationData.length > 0 ? educationData.map((e) => ({
    ...e,
    endDate: e.endDate ?? undefined,
    description: e.description ?? undefined,
  })) : [];
  const displayExperience = experienceData.length > 0 ? experienceData.map((e) => ({
    ...e,
    location: e.location ?? undefined,
    endDate: e.endDate ?? undefined,
  })) : [];

  const handleDownloadResume = async () => {
    if (!profile) {
      alert("Please set up your profile in the admin panel first.");
      return;
    }
    await generateResumePDF({
      profile,
      skills: displaySkills,
      experience: displayExperience,
      education: displayEducation,
      projects: displayProjects,
    });
  };

  return (
    <div className="min-h-screen">
      <Navigation name={displayName} profilePhotoUrl={displayProfilePhoto} />
      <HeroSection
        name={displayName}
        intro={displayIntro}
        images={displayHeroImages}
        email={displayEmail}
        phone={displayPhone}
        github={displayGithub}
        linkedin={displayLinkedin}
        twitter={displayTwitter}
        onDownloadResume={handleDownloadResume}
      />
      {displayArticles.length > 0 && (
        <ArticlesSection articles={displayArticles} />
      )}
      {displayExperience.length > 0 && (
        <ExperienceSection experiences={displayExperience} />
      )}
      {displayEducation.length > 0 && (
        <EducationSection education={displayEducation} />
      )}
      <SkillsSection skills={displaySkills} />
      {displayProjects.length > 0 && (
        <ProjectsSection projects={displayProjects} />
      )}
      <ContactSection
        email={displayEmail}
        phone={displayPhone}
        github={displayGithub}
        linkedin={displayLinkedin}
        twitter={displayTwitter}
      />
      <Footer
        name={displayName}
        github={displayGithub}
        linkedin={displayLinkedin}
        twitter={displayTwitter}
      />
    </div>
  );
}
