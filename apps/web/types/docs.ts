export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface DocFrontmatter {
  title: string;
  description: string;
  category: string;
}

export interface Doc {
  slug: string[];
  frontmatter: DocFrontmatter;
  headings: DocHeading[];
  content: string;
}