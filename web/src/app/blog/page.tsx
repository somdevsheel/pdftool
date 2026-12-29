import { buildToolMetadata } from '@/lib/seo';
import Listing from './Listing';

export const metadata = buildToolMetadata({
  path: '/blog',
  title: 'PDF Tips and Tutorials',
  description: 'Read step-by-step guides to merging, converting, editing and compressing PDF files.',
});

export default function Page() {
  return <Listing />;
}
