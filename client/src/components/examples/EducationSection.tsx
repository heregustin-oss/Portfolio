import EducationSection from "../EducationSection";

export default function EducationSectionExample() {
  const mockEducation = [
    {
      id: "1",
      institution: "Stanford University",
      degree: "Bachelor of Science in Computer Science",
      field: "Computer Science",
      startDate: "2016",
      endDate: "2020",
      description: "Focused on software engineering, algorithms, and web development. GPA: 3.8/4.0",
    },
    {
      id: "2",
      institution: "Online Courses",
      degree: "Advanced Web Development",
      field: "Web Development",
      startDate: "2021",
      endDate: "2022",
      description: "Completed certifications in React, Node.js, and cloud architecture from leading platforms.",
    },
  ];

  return <EducationSection education={mockEducation} />;
}
