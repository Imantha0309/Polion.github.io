export interface User {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  image: string | null;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  preview: string;
  createdAt: Date;
}

export interface WebsitePage {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface PublishedWebsite {
  id: string;
  domain: string;
  url: string;
  publishedAt: Date;
}

export interface Website {
  id: string;
  name: string;
  domain: string | null;
  isPublished: boolean;
  ownerId: string;
  owner?: User | null;
  pages?: WebsitePage[];
  published?: PublishedWebsite | null;
}

export interface SessionUser {
  id: string;
  name: string | null;
  email: string;
}
