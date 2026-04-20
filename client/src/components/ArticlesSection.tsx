import ArticleCard from "./ArticleCard";

interface Article {
  id: string;
  title: string;
  excerpt: string;
  featuredImageUrl?: string;
  readTime: number;
  publishedAt: Date;
}

interface ArticlesSectionProps {
  articles: Article[];
  onArticleClick?: (id: string) => void;
}

export default function ArticlesSection({ articles, onArticleClick }: ArticlesSectionProps) {
  return (
    <section id="articles" className="py-20 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <h2 className="text-4xl md:text-5xl font-semibold mb-12" data-testid="heading-articles">
          Articles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              {...article}
              featuredImage={article.featuredImageUrl}
              onClick={() => onArticleClick?.(article.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
