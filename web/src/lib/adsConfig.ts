// Verification is independent of ad serving. Do not enable ads until hosting,
// publisher approval, placements and regional consent have been reviewed.
export const ADS_ENABLED = false;
const id = (process.env.ADSENSE_PUBLISHER_ID || '').trim().replace(/^ca-/, '');
export const publisherId = /^pub-[0-9]{16}$/.test(id) ? id : null;
