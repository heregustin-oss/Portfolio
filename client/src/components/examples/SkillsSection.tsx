import SkillsSection from "../SkillsSection";

export default function SkillsSectionExample() {
  const mockSkills = [
    { id: "1", name: "React", category: "Frontend", proficiency: 90 },
    { id: "2", name: "TypeScript", category: "Frontend", proficiency: 85 },
    { id: "3", name: "Tailwind CSS", category: "Frontend", proficiency: 95 },
    { id: "4", name: "Node.js", category: "Backend", proficiency: 80 },
    { id: "5", name: "Express", category: "Backend", proficiency: 85 },
    { id: "6", name: "PostgreSQL", category: "Backend", proficiency: 75 },
    { id: "7", name: "Figma", category: "Design", proficiency: 80 },
    { id: "8", name: "Photoshop", category: "Design", proficiency: 70 },
    { id: "9", name: "Git", category: "Tools", proficiency: 90 },
  ];

  return <SkillsSection skills={mockSkills} />;
}
