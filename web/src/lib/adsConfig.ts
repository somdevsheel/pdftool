// Verification is independent of ad serving. Do not enable ads until hosting,
// publisher approval, placements and regional consent have been reviewed.
export const ADS_ENABLED = false;
// Arutech Consultancy Services LLP's public seller ID, for production verification only.
const productionId = process.env.VERCEL_ENV === 'production' ? 'pub-4466499836015613' : '';
const id = (process.env.ADSENSE_PUBLISHER_ID ?? productionId).trim().replace(/^ca-/, '');
export const publisherId = /^pub-[0-9]{16}$/.test(id) ? id : null;
