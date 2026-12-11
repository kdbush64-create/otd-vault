import { defineCollection, z } from 'astro:content';

const postSchema = z.object({
  title: z.string(),
  date: z.coerce.string(),
  description: z.string().optional(),
  tags: z.union([z.string(), z.array(z.string())]).optional(),
  gallery: z.array(z.object({ image: z.string(), caption: z.string().max(500).optional(), alt: z.string().optional() })).max(30).optional(),
  image: z.string().optional(),
  signoff: z.string().optional(),
  shortCode: z.string().optional(),
  draft: z.boolean().optional(),
  callToAction: z.string().optional(),
  affiliateLinks: z.array(z.object({
    label: z.string(),
    url: z.string(),
  })).optional(),
});

const locationSchema = postSchema.extend({
  address: z.string().optional(),
  website: z.string().optional(),
  rating: z.string().optional(),
  cost: z.string().optional(),
  bestSeason: z.string().optional(),
  recommendedStay: z.string().optional(),
  pairWith: z.string().optional(),
});

const tableSchema = locationSchema.extend({
  foodType: z.string().max(50).optional(),
  whatYouOrdered: z.string().optional(),
  serviceQuality: z.string().optional(),
  ambiance: z.string().optional(),
  bestFor: z.string().optional(),
  wouldReturn: z.string().optional(),
});

const gearSchema = postSchema.extend({
  affiliate: z.boolean().optional(),
  website: z.string().optional(),
  manufacturerUrl: z.string().optional(),
  useCase: z.string().optional(),
  pros: z.union([z.string(), z.array(z.string())]).optional(),
  cons: z.union([z.string(), z.array(z.string())]).optional(),
  buildQuality: z.string().optional(),
  timeFieldTested: z.string().optional(),
  bestFor: z.string().optional(),
  wouldBuyAgain: z.string().optional(),
  rating: z.string().optional(),
  addToPicks: z.boolean().optional(),
  picksCategory: z.string().optional(),
  picksBlurb: z.string().optional(),
});

const affiliateSchema = postSchema.extend({
  affiliate: z.boolean().optional(),
});

const chowSchema = postSchema.extend({
  affiliate: z.boolean().optional(),
  rating: z.string().optional(),
  prepTime: z.string().optional(),
  cookTime: z.string().optional(),
  totalTime: z.string().optional(),
  servings: z.string().optional(),
  difficulty: z.string().optional(),
  equipmentNeeded: z.union([z.string(), z.array(z.string())]).optional(),
  substitutionNotes: z.string().optional(),
  storageNotes: z.string().optional(),
});

const picksSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.string().optional(),
  retailer: z.string().optional(),
  affiliateUrl: z.string(),
  reviewLink: z.string().optional(),
  rating: z.string().optional(),
  priceNoted: z.string().optional(),
  active: z.boolean().optional(),
});

const lifestyleSchema = postSchema.extend({
  affiliate: z.boolean().optional(),
  affiliateLinks: z.array(z.object({
    label: z.string(),
    url: z.string(),
    priceNoted: z.string().optional(),
  })).optional(),
  series: z.string().nullable().optional(),
  seriesOrder: z.number().nullable().optional(),
  seriesTitle: z.string().nullable().optional(),
  seriesImage: z.string().nullable().optional(),
  seriesImageCaption: z.string().nullable().optional(),
});

const xpostSchema = z.object({
  title: z.string(),
  date: z.coerce.string(),
  xhandle: z.string().optional(),
  approved: z.boolean().optional(),
});

const pageSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
});

export const collections = {
  dispatch: defineCollection({ schema: postSchema }),
  transit:  defineCollection({ schema: locationSchema }),
  gear:     defineCollection({ schema: gearSchema }),
  coord:    defineCollection({ schema: locationSchema }),
  table:    defineCollection({ schema: tableSchema }),
  chow:     defineCollection({ schema: chowSchema }),
  picks:    defineCollection({ schema: picksSchema }),
  xposts:   defineCollection({ schema: xpostSchema }),
  pages:    defineCollection({ schema: pageSchema }),
  lifestyle: defineCollection({ schema: lifestyleSchema }),
};
