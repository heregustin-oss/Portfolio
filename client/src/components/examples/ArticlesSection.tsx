import ArticlesSection from "../ArticlesSection";
import heroImage1 from "@assets/generated_images/Workspace_desk_setup_photo_baf6e1fa.png";
import heroImage2 from "@assets/generated_images/Professional_working_at_desk_a97a4290.png";
import heroImage3 from "@assets/generated_images/Tech_workspace_with_monitors_1ce7cb8a.png";

export default function ArticlesSectionExample() {
  const mockArticles = [
    {
      id: "1",
      title: "Building Modern Web Applications",
      excerpt: "Learn how to create performant and scalable web applications using React and modern development tools.",
      featuredImageUrl: heroImage1,
      readTime: 5,
      publishedAt: new Date("2024-01-15"),
    },
    {
      id: "2",
      title: "Design Systems That Scale",
      excerpt: "Creating consistent and maintainable design systems for growing products.",
      featuredImageUrl: heroImage2,
      readTime: 7,
      publishedAt: new Date("2024-02-20"),
    },
    {
      id: "3",
      title: "The Future of Web Development",
      excerpt: "Exploring emerging trends and technologies shaping the next generation of web applications.",
      featuredImageUrl: heroImage3,
      readTime: 6,
      publishedAt: new Date("2024-03-10"),
    },
  ];

  return <ArticlesSection articles={mockArticles} onArticleClick={(id) => console.log("Article clicked:", id)} />;
}
