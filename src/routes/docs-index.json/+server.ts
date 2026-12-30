import { getLocalizedArticles } from "$lib/docs";
import { getLocale } from "$lib/paraglide/runtime.js";
import { json } from "@sveltejs/kit";

export const GET = () => {
  const locale = getLocale();
  const articles = getLocalizedArticles(locale);
  return json(
    articles.map((article) => ({
      title: article.title,
      url: `/docs/${article.slug}`,
      description: article.description,
      searchText:
        `${article.title} ${article.description} ${article.tags.join(" ")}`.toLowerCase(),
    })),
    {
      headers: {
        "cache-control": "private, max-age=300",
        vary: "Cookie",
      },
    },
  );
};
