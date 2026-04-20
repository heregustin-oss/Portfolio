import ProjectCard from "../ProjectCard";
import heroImage1 from "@assets/generated_images/Workspace_desk_setup_photo_baf6e1fa.png";

export default function ProjectCardExample() {
  return (
    <div className="max-w-md">
      <ProjectCard
        id="1"
        title="E-Commerce Platform"
        description="A full-featured e-commerce platform with payment integration, inventory management, and analytics dashboard."
        imageUrl={heroImage1}
        techStack={["React", "Node.js", "PostgreSQL", "Stripe"]}
        liveUrl="https://example.com"
        githubUrl="https://github.com/example/project"
      />
    </div>
  );
}
