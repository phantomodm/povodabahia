

// This page is now a duplicate of the social page to represent the timeline.
// For a real application, this could be a different view or curated feed.
import SocialPage from '../social/page';
import { Locale } from '@/i18n-config';

export default async function TimelinePage({ params }: { params: { lang: Locale }}) {
    return SocialPage({ params });
}
