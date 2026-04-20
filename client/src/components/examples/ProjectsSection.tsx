import ProjectsSection from "../ProjectsSection";
import heroImage1 from "@assets/generated_images/Workspace_desk_setup_photo_baf6e1fa.png";
import heroImage2 from "@assets/generated_images/Professional_working_at_desk_a97a4290.png";

export default function ProjectsSectionExample() {
  const mockProjects = [
    {
      id: "1",
      title: "E-Commerce Platform",
      description: "A full-featured e-commerce platform with payment integration, inventory management, and analytics dashboard.",
      imageUrl: heroImage1,
      techStack: ["React", "Node.js", "PostgreSQL", "Stripe"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com/example/project",
    },
    {
      id: "2",
      title: "Task Management App",
      description: "Collaborative task management application with real-time updates and team collaboration features.",
      imageUrl: heroImage2,
      techStack: ["React", "TypeScript", "Firebase"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com/example/tasks",
    },
  ];

  return <ProjectsSection projects={mockProjects} />;
}
