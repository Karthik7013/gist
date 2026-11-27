export type Category = { name: string; slug: string };

export type Summary = {
  id: number;
  slug: string;
  title: string;
  hook: string;
  image_url: string | null;
  category: Category | null;
};

export type SummaryFull = Summary & {
  body: string;
  key_points: string[];
  source_title: string;
  source_url: string;
  license: string;
  author: string | null;
  image_credit: string | null;
};
