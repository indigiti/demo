# LexBL editorial image engine

All 25 articles have explicit media assignments, including a topic-specific featured image, contextual planning diagram and evidence graphic or existing school photograph. The original 32,069 article body words are unchanged. Build-time Sharp generates 640px and 1200px WebP/AVIF variants plus 1200×675 JPEG social images. No third-party runtime requests. Some existing school photographs repeat across articles; those are labelled contextual images, not proof of licensed campuses or STEM delivery. Original diagrams are illustrative, not statistical evidence or official approval criteria.

## Stock integration
Provider references: https://pixabay.com/api/docs/ and https://www.pexels.com/api/documentation/; review https://pixabay.com/service/license-summary/ and https://www.pexels.com/license/ plus current provider terms. Use an authorised API key in the local shell environment, never in Git, public JS or a NEXT_PUBLIC variable. No credentials are supplied by this release. Pixabay requires local hosting rather than permanent hotlinks; only individually reviewed photos are imported. Pexels and photographer credit is displayed with a source link. API results cached for at least 24 hours; no bulk downloading. Do not imply endorsement or use sensitive identifiable child imagery without suitable permissions.

1. From lexbl, install dependencies and run `npm run media:stock -- search school-campus-planning pixabay` (or pexels).
2. Review the returned candidate IDs, contributor, preview and original source page. Confirm relevance, license, attribution and third-party rights; avoid misleading representations of Lexicon. Search results are candidates, never automatic publications.
3. Create a local review JSON file outside Git (set MEDIA_REVIEW_FILE to its path) with approved=true, slug, provider, id, reviewer, reviewedAt (YYYY-MM-DD), rightsNote and accurate alt. No invented approval.
4. Run `npm run media:stock -- import school-campus-planning pixabay ID`. The script validates the approved record and allowed download host, limits bytes and dimensions, strips metadata, creates a local WebP and records source, author, license and digest. Commit the reviewed local asset and registry change.
5. `npm run media:stock -- remove school-campus-planning pixabay` reverts to the default. Build and inspect all generated variants. Unused imported assets can be removed after review.
6. Keep private review records and evidence in approved storage; production asset rights approval must cover both existing Lexicon and imported images.

No stock API request or stock photo import was performed during development because no keys or reviewed selections were provided. Original diagrams and existing locally stored photographs work without any keys. The media tool is a local editorial CLI, not a deployed web admin interface.

## Build and QA
npm run build runs local image generation; generated output is gitignored but included in static export. Source manifest and selected stock assets are versioned. CI verifies 25 article assignments, each rendered article with three figures, alt, social image, local files, dimensions and per-asset size budget. Production sitemap includes image URLs only when indexing is authorised. Staging remains noindex. Subtle image reveal/hover and reduced-motion support; no heavy scroll library or image hotlink. Review live device rendering, original image rights and real production performance before publication.
