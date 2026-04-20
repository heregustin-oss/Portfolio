import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface ArticleCardProps {
  id: string;
  title: string;
  excerpt: string;
  featuredImage?: string;
  readTime: number;
  publishedAt: Date;
  onClick?: () => void;
}

export default function ArticleCard({
  id,
  title,
  excerpt,
  featuredImage,
  readTime,
  publishedAt,
  onClick,
}: ArticleCardProps) {
  return (
    <Card
      className="overflow-hidden cursor-pointer hover-elevate active-elevate-2 transition-all duration-300"
      onClick={onClick}
      data-testid={`card-article-${id}`}
    >
      {featuredImage && (
        <div className="aspect-video overflow-hidden">
          <img
            src={featuredImage}
            alt={title}
            className="w-full h-full object-cover"
            data-testid={`img-article-${id}`}
          />
        </div>
      )}
      <div className="p-6 space-y-3">
        <h3 className="text-2xl font-semibold line-clamp-2" data-testid={`text-article-title-${id}`}>
          {title}
        </h3>
        <p className="text-muted-foreground line-clamp-3" data-testid={`text-article-excerpt-${id}`}>
          {excerpt}
        </p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span data-testid={`text-article-readtime-${id}`}>{readTime} min read</span>
          </div>
          <span data-testid={`text-article-date-${id}`}>
            {publishedAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </span>
        </div>
      </div>
    </Card>
  );
}
