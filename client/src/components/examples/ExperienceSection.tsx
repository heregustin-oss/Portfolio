import ExperienceSection from "../ExperienceSection";

export default function ExperienceSectionExample() {
  const mockExperiences = [
    {
      id: "1",
      company: "Tech Innovations Inc",
      position: "Senior Full-Stack Developer",
      location: "San Francisco, CA",
      startDate: "Jan 2022",
      endDate: undefined,
      description: "Leading development of customer-facing web applications using React and Node.js.\nImplemented microservices architecture reducing response time by 40%.\nMentoring junior developers and conducting code reviews.",
    },
    {
      id: "2",
      company: "Digital Solutions Ltd",
      position: "Full-Stack Developer",
      location: "Remote",
      startDate: "Jun 2020",
      endDate: "Dec 2021",
      description: "Developed and maintained e-commerce platforms for multiple clients.\nBuilt RESTful APIs and integrated third-party payment systems.\nImproved application performance and user experience.",
    },
  ];

  return <ExperienceSection experiences={mockExperiences} />;
}
