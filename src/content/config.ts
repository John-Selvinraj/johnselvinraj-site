import { defineCollection, z } from 'astro:content';

const caseStudies = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    client: z.string(),
    contact: z.string().optional(),
    excerpt: z.string(),
    heroImage: z.string(),
    tags: z.array(z.string()),
    region: z.enum(['asia', 'australia', 'europe', 'north-america']),
    publishedDate: z.coerce.date(),
    featured: z.boolean().optional().default(false),
    order: z.number().optional().default(0),
    testimonial: z
      .object({
        name: z.string(),
        role: z.string(),
        quote: z.string(),
        avatar: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = {
  'case-studies': caseStudies,
};
