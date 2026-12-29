import { buildToolMetadata } from '@/lib/seo';
import Listing from './Listing';

export const metadata = buildToolMetadata({
  path: '/tech-news',
  title: 'Technology News',
  description: 'Browse the latest technology news and updates on Freenoo.',
});

export default function Page() {
  return <Listing />;
}
