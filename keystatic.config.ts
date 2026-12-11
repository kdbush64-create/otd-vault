import { config, fields, collection } from '@keystatic/core';
import { withCounter } from './src/keystatic/counter';

const ratingOptions = [
  { label: '— not rated —', value: '' },
  { label: '★☆☆☆☆ (1/5)', value: '1' },
  { label: '★★☆☆☆ (2/5)', value: '2' },
  { label: '★★★☆☆ (3/5)', value: '3' },
  { label: '★★★★☆ (4/5)', value: '4' },
  { label: '★★★★★ (5/5)', value: '5' },
];
const costOptions = [
  { label: '— not set —', value: '' },
  { label: 'Budget', value: 'Budget' },
  { label: 'Moderate', value: 'Moderate' },
  { label: 'Competitive', value: 'Competitive' },
  { label: 'Premium', value: 'Premium' },
  { label: 'Upscale', value: 'Upscale' },
];
const yesNoOptions = [
  { label: '— not set —', value: '' },
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' },
];
const categoryOptions = [
  { label: '— select category —', value: '' },
  { label: 'Health & Supplements', value: 'health-supplements' },
  { label: 'Health & Beauty', value: 'health-beauty' },
  { label: 'Kitchen & Food', value: 'kitchen-food' },
  { label: 'Tools & Hardware', value: 'tools-hardware' },
  { label: 'Home & Appliances', value: 'home-appliances' },
  { label: 'Everyday Gear', value: 'everyday-gear' },
  { label: 'Tech & Security', value: 'tech-security' },
];

const postFields = {
  title: withCounter(fields.slug({ name: { label: 'Title' } }), { recommendMax: 70 }),
    date: fields.datetime({
    label: 'Date & Time',
    description: 'Pick the publish date and time.',
    validation: { isRequired: true },
  }),
  description: withCounter(fields.text({
    label: 'Description for SEO',
    multiline: true,
    description: 'SEO only — not shown on page. 150–160 chars, plain text, no quotes or markdown.',
    validation: { isRequired: true, length: { min: 50, max: 160 } },
  }), { min: 50, max: 160 }),
  tags: fields.text({ label: 'Tags', description: 'Space-separated keywords, e.g. texas food bbq' }),
  shortCode: withCounter(fields.text({
    label: 'Short Link Code (optional)',
    description: 'Lowercase words with dashes, e.g. xmas-bill. Creates v64otd.com/s/xmas-bill plus /x/, /fb/, /bsky/ and /th/ versions with tracking tags. Never reuse a code for a different article.',
    validation: { length: { max: 40 }, pattern: { regex: /^$|^[a-z0-9][a-z0-9-]*$/, message: 'Use lowercase letters, numbers and dashes only (e.g. xmas-bill).' } },
  }), { max: 40 }),
  gallery: fields.array(
    fields.object({
      image: fields.image({ label: 'Image', directory: 'public/images/posts', publicPath: '/images/posts/' }),
      caption: withCounter(fields.text({ label: 'Caption', description: 'Optional — up to 220 characters', validation: { length: { max: 220 } } }), { max: 220 }),
      alt: withCounter(fields.text({ label: 'Alt text', description: 'Describe the image for screen readers and search engines. Up to 250 characters.', validation: { length: { max: 250 } } }), { max: 250 }),    }),
    { label: 'Gallery', itemLabel: (props) => props.fields.caption.value || 'Image', validation: { length: { max: 30 } } }
  ),
    content: fields.markdoc({
    label: 'Content',
    options: { image: { directory: 'public/images/posts', publicPath: '/images/posts/' } },
  }),
  signoff: fields.text({
    label: 'Signoff Line (optional)',
    description: 'e.g. V64OTD // THE FILE GETS CLOSED. THE DAMAGE DOESN’T. Leave blank to skip entirely.',
  }),
  downloadUrl: fields.url({
    label: 'Download URL (PDF)',
    description: 'Optional — publicly hosted PDF link. A download button will appear on the dispatch page.',
  }),
};

// Price now lives per-link, not as a single article-level field — supports multi-product articles
const affiliateLinksField = (description) => fields.array(
  fields.object({
    label: fields.text({ label: 'Product / Item Name', description: 'e.g. Lodge Cast Iron Dutch Oven' }),
    url: fields.url({ label: 'Affiliate URL' }),
    priceNoted: fields.text({
      label: 'Price When Reviewed (optional)',
      description: 'What you saw at the time — not a guarantee. Leave blank if you’d rather not track it.',
    }),
  }),
  {
    label: 'Shop This / Affiliate Links',
    description,
    itemLabel: (props) => props.fields.label.value || 'Link',
  }
);

const listField = (label, itemLabel, description) =>
  fields.array(fields.text({ label: itemLabel }), {
    label,
    description,
    itemLabel: (props) => props.value || itemLabel,
  });

const affiliateFields = {
  ...postFields,
  affiliate: fields.checkbox({ label: 'Contains affiliate links', defaultValue: false }),
};


const draftField = fields.checkbox({
  label: 'Draft (hide from site)',
  description: 'Checked = saved but not published. Uncheck and save to publish.',
  defaultValue: false,
});

const locationFields = {
  ...postFields,
  address: fields.text({ label: 'Address' }),
  website: fields.url({ label: 'Website URL' }),
  rating: fields.select({ label: 'Rating', description: 'Be honest, not generous — save 5 stars for something you’d genuinely send a friend to.', options: ratingOptions, defaultValue: '' }),
  cost: fields.select({ label: 'Cost', options: costOptions, defaultValue: '' }),
  content: fields.markdoc({ label: 'Summary' }),
};

// ---- Gear ----
const gearFields = {
  ...affiliateFields,
  rating: fields.select({ label: 'Rating', description: 'Reserve 5 stars for something you’d buy again without thinking twice.', options: ratingOptions, defaultValue: '' }),
  manufacturerUrl: fields.url({ label: 'Manufacturer / Product Page (non-affiliate)', description: 'The brand’s own page, for reference — not a buy link.' }),
  website: fields.url({ label: 'Website / Product Page URL' }),
  useCase: fields.text({ label: 'Use Case', description: 'One sentence: what job is this actually for? Helps readers self-select fast.' }),
  pros: listField('Pros', 'Pro', 'Be specific — “doesn’t fog in humidity” beats “works well.”'),
  cons: listField('Cons', 'Con', 'Don’t skip this even for things you love — zero cons reads as an ad, not a review.'),
  buildQuality: fields.text({ label: 'Build Quality / Durability Note', multiline: true, description: 'How does it actually feel after real use — scuffed, loose, still solid?' }),
  timeFieldTested: fields.text({ label: 'Time Field-Tested', description: 'Be specific: “3 weekend trips” tells readers more than “a while.”' }),
  bestFor: fields.text({ label: 'Best For / Not For', description: 'Who should buy this — and who should skip it for something else?' }),
  wouldBuyAgain: fields.select({ label: 'Would You Buy It Again?', description: 'The simplest honest test there is.', options: yesNoOptions, defaultValue: '' }),
  affiliateLinks: affiliateLinksField('Add a link for every product named above, including any paired item.'),
  addToPicks: fields.checkbox({
    label: 'Add to OTD Picks',
    description: 'Shows this review on the Picks page. Name, rating and review link come from this review. The Shop button uses the first Affiliate Link, or the Website / Product Page URL if there is none.',
    defaultValue: false,
  }),
  picksCategory: fields.select({ label: 'Picks Category', description: 'Which filter it appears under on the Picks page.', options: categoryOptions, defaultValue: '' }),
  picksBlurb: fields.text({ label: 'Picks Blurb (optional)', multiline: true, description: 'One or two sentences for the Picks card. Leave blank to use the Description.' }),
};

// ---- The Table (restaurants) ----
const tableFields = {
  ...locationFields,
  foodType: withCounter(fields.text({ label: 'Food Type', description: 'e.g. BBQ, Italian, Tex-Mex (50 chars max)', validation: { length: { max: 50 } } }), { max: 50 }),
  whatYouOrdered: fields.text({ label: 'What You Ordered', multiline: true, description: 'Name actual dishes — “the food was good” tells a reader nothing they can act on.' }),
  serviceQuality: fields.text({ label: 'Service Quality', description: 'A specific moment (fast refill, forgotten order) beats “service was fine.”' }),
  ambiance: fields.text({ label: 'Ambiance / Atmosphere', description: 'Noise, lighting, crowd — the things that decide if it’s date-night or quick-lunch.' }),
  bestFor: fields.text({ label: 'Best For', description: 'Be specific about occasion, not just “good restaurant.”' }),
  wouldReturn: fields.select({ label: 'Would You Return?', description: 'If the honest answer is no, say so — that’s the useful part.', options: yesNoOptions, defaultValue: '' }),
  affiliateLinks: affiliateLinksField('Rare for restaurants, but use this if a reservation platform link applies.'),
};

// ---- The Kitchen (recipes) ----
const chowFields = {
  ...affiliateFields,
  rating: fields.select({ label: 'Rating', description: 'Rate how it actually turned out for you, not how good it sounds on paper.', options: ratingOptions, defaultValue: '' }),
  prepTime: fields.text({ label: 'Prep Time', description: 'Time yourself the first time — most recipe times online are optimistic.' }),
  cookTime: fields.text({ label: 'Cook Time' }),
  totalTime: fields.text({ label: 'Total Time' }),
  servings: fields.text({ label: 'Servings / Yield', description: 'How many people did this actually feed at your table?' }),
  difficulty: fields.select({
    label: 'Difficulty',
    description: 'Rate based on technique required, not just time.',
    options: [{ label: '— not set —', value: '' }, { label: 'Easy', value: 'easy' }, { label: 'Medium', value: 'medium' }, { label: 'Hard', value: 'hard' }],
    defaultValue: '',
  }),
  equipmentNeeded: listField('Equipment Needed', 'Item', 'Anything beyond basic pots/pans a reader would need to buy.'),
  substitutionNotes: fields.text({ label: 'Key Ingredient Notes / Substitutions', multiline: true, description: 'What worked if you didn’t have the exact ingredient on hand?' }),
  storageNotes: fields.text({ label: 'Storage / Leftovers Note', multiline: true, description: 'How long did leftovers actually stay good, and how did you store them?' }),
  affiliateLinks: affiliateLinksField('Tools, pans, or ingredients worth linking directly.'),
};

// ---- Travel (transit + coord — shared shape, separate collections) ----
const travelFields = {
  ...locationFields,
  bestSeason: fields.text({ label: 'Best Time to Visit / Season', description: 'Be specific about months or conditions, not just “summer.”' }),
  recommendedStay: fields.text({ label: 'Recommended Length of Stay', description: 'How long did you actually need before it felt like enough?' }),
  pairWith: fields.text({ label: "What’s Nearby / Pair With", multiline: true, description: 'What’s worth combining this with on the same trip?' }),
  bestFor: fields.text({ label: 'Best For', description: 'Be specific about who this is — and isn’t — a good fit for.' }),
  affiliateLinks: affiliateLinksField('Booking link if you have one — Vrbo or Booking.com, not Airbnb.'),
};

// ---- Lifestyle (narrative content — health, travel essays, pets, etc.) ----
const lifestyleFields = {
  draft: draftField,
  ...affiliateFields,
  affiliateLinks: affiliateLinksField('Add a link for anything mentioned worth pointing readers toward — no pressure to link everything.'),
  series: fields.relationship({
    label: 'Series (optional)',
    description: 'Pick a series, or leave empty if this article is not part of one. To start a new series, create it under Series in the sidebar first.',
    collection: 'series',
  }),
  seriesOrder: fields.integer({
    label: 'Series Order (optional)',
    description: 'Position in series — 1, 2, 3... Leave blank if not part of a series.',
  }),
  seriesTitle: fields.text({
    label: 'Series Display Name (optional)',
    description: 'Human-readable name shown on the series page — e.g. My Adrenal Tumor Journey. Only needs to be set on one article; use the same value on all.',
  }),
    seriesImage: fields.image({
    label: 'Series Image (optional)',
    description: 'Picture shown on the series page between the title and the chapter list. Set it on Chapter 1 only.',
    directory: 'public/images/series',
    publicPath: '/images/series/',
  }),
  seriesImageCaption: fields.text({
    label: 'Series Image Caption (optional)',
    description: 'Title, artist, year and source. Example: "The County Election," George Caleb Bingham, 1852. Library of Congress.',
  }),
  signoff: fields.text({
    label: 'Signoff Line (optional)',
    description: 'e.g. V64OTD // THE FILE GETS CLOSED. THE DAMAGE DOESN’T. Leave blank to skip entirely.',
  }),
};

// ---- Picks (affiliate product cards — no full review required) ----
const picksFields = {
  title: fields.slug({ name: { label: 'Product Name' } }),
  description: fields.text({
    label: 'Short Description',
    multiline: true,
    description: 'One or two sentences — what it is and why it’s worth noting.',
    validation: { isRequired: true },
  }),
  category: fields.select({
    label: 'Category',
    options: categoryOptions,
    defaultValue: '',
  }),
  retailer: fields.text({
    label: 'Retailer',
    description: 'e.g. Amazon, Direct',
  }),
  affiliateUrl: fields.url({
    label: 'Affiliate / Shop URL',
    validation: { isRequired: true },
  }),
  reviewLink: fields.text({
    label: 'Review Article Link (optional)',
    description: 'Relative path to the review, e.g. /gear/daviky-weekly-pill-organizer-review',
  }),
  rating: fields.select({
    label: 'Rating (optional)',
    options: ratingOptions,
    defaultValue: '',
  }),
  priceNoted: fields.text({
    label: 'Price When Noted (optional)',
    description: 'What you saw at the time — not a guarantee.',
  }),
  active: fields.checkbox({
    label: 'Show on picks page',
    defaultValue: true,
  }),
  content: fields.markdoc({ label: 'Notes (optional)', description: 'Any additional context — leave blank for a standard card.' }),
};

export default config({
  storage: { kind: 'cloud' },
  cloud: { project: 'otd-vault/otd-vault' },
  ui: {
    brand: { name: 'v64otd.com' },
    navigation: {
      Dispatch: ['dispatch'],
      'Reviews & Gear': ['gear', 'table', 'chow', 'transit', 'coord'],
      'My Ledger': ['lifestyle', 'series'],
      Picks: ['picks'],
      Site: ['pages'],
      Other: ['xposts'],
    },
  },
  collections: {
    dispatch:  collection({ label: 'Dispatch', columns: ['title', 'date'], slugField: 'title', path: 'src/content/dispatch/*',  format: { frontmatter: 'yaml', contentField: 'content' }, schema: { draft: draftField, ...postFields } }),
    gear:      collection({ label: 'Gear',                slugField: 'title', path: 'src/content/gear/*',      format: { frontmatter: 'yaml', contentField: 'content' }, schema: gearFields }),
    table:     collection({ label: 'The Table',           slugField: 'title', path: 'src/content/table/*',     format: { frontmatter: 'yaml', contentField: 'content' }, schema: tableFields }),
    chow:      collection({ label: 'The Kitchen',         slugField: 'title', path: 'src/content/chow/*',      format: { frontmatter: 'yaml', contentField: 'content' }, schema: chowFields }),
    transit:   collection({ label: 'Travel — Road Trip',  slugField: 'title', path: 'src/content/transit/*',   format: { frontmatter: 'yaml', contentField: 'content' }, schema: travelFields }),
    coord:     collection({ label: 'Getaways',            slugField: 'title', path: 'src/content/coord/*',     format: { frontmatter: 'yaml', contentField: 'content' }, schema: travelFields }),
    lifestyle: collection({ label: 'My Ledger', columns: ['title', 'date'], slugField: 'title', path: 'src/content/lifestyle/*', format: { frontmatter: 'yaml', contentField: 'content' }, schema: lifestyleFields }),
    series: collection({
      label: 'Series',
      slugField: 'name',
      path: 'src/data/series/*',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Series Name', description: 'The address slug is made from this, e.g. Texas Water Wars becomes texas-water-wars.' } }),
      },
    }),
    picks:     collection({ label: 'Picks',               slugField: 'title', path: 'src/content/picks/*',     format: { frontmatter: 'yaml', contentField: 'content' }, schema: picksFields }),
    xposts:    collection({ label: 'X Posts',  slugField: 'title', path: 'src/content/xposts/*',  format: { frontmatter: 'yaml', contentField: 'content' }, schema: {
      title: fields.slug({ name: { label: 'Title' } }),
      date: fields.date({ label: 'Date', validation: { isRequired: true } }),
      xhandle: fields.text({ label: 'X Handle' }),
      approved: fields.checkbox({ label: 'Approved — publish to site', defaultValue: false }),
      content: fields.markdoc({ label: 'Content' }),
    }}),
    pages: collection({ label: 'Pages', slugField: 'title', path: 'src/content/pages/*', format: { frontmatter: 'yaml', contentField: 'content' }, schema: {
      title: fields.slug({ name: { label: 'Title' } }),
      description: withCounter(fields.text({
        label: 'Description for SEO',
        multiline: true,
        description: 'SEO only — not shown on page. 150–160 chars, plain text, no quotes or markdown.',
        validation: { isRequired: true, length: { min: 50, max: 160 } },
      }), { min: 50, max: 160 }),
      content: fields.markdoc({ label: 'Content' }),
    }}),
  },
});
