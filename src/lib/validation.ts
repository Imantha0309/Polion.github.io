import { z } from "zod";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const websiteSchema = z.object({
  name: z.string().min(1, "Website name is required"),
  domain: z.string().url("Please enter a valid URL"),
});

export const templateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  preview: z.string().url("Please enter a valid image URL"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type WebsiteInput = z.infer<typeof websiteSchema>;
export type TemplateInput = z.infer<typeof templateSchema>;
