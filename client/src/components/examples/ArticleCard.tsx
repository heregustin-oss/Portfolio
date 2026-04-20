import ArticleCard from "../ArticleCard";
import heroImage1 from "@assets/generated_images/Workspace_desk_setup_photo_baf6e1fa.png";

export default function ArticleCardExample() {
  return (
    <div className="max-w-sm">
      <ArticleCard
        id="1"
        title="Building Modern Web Applications with React"
        excerpt="Learn how to create performant and scalable web applications using React and modern development tools."
        featuredImage={heroImage1}
        readTime={5}
        publishedAt={new Date("2024-01-15")}
        onClick={() => console.log("Article clicked")}
      />
    </div>
  );
}
