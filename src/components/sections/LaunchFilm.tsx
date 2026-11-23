import { Section, SectionHead } from '@/components/ui/Section';
import { VideoPlayer } from '@/components/VideoPlayer';

/**
 * The Kobocent launch film (2026-11-22): one minute on what Kobocent is, straight after the hero. Only the poster loads
 * with the page; the 3 MB MP4 (public/videos/launch.mp4, 1280×720) is fetched on play. The button below it takes people
 * to the three product walkthroughs (#watch), which sit right after "How it works". Source: kobocent-web scripts/films
 * (launch.html). The VideoObject data lets Google show the film in video results.
 */
const LD = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'Kobocent in a minute',
  description: 'Buy digital dollars with local currency or bring in the crypto you are paid in, send them across borders, get paid from abroad, pay suppliers, and use them at home: pay bills, withdraw to your bank, swap, bridge and earn.',
  thumbnailUrl: ['https://www.kobocent.com/videos/launch.jpg'],
  contentUrl: 'https://www.kobocent.com/videos/launch.mp4',
  uploadDate: '2026-11-22',
  duration: 'PT1M10S',
  publisher: { '@type': 'Organization', name: 'Kobocent', logo: { '@type': 'ImageObject', url: 'https://www.kobocent.com/icons/icon-512.png' } },
};

export function LaunchFilm() {
  return (
    <Section id="film" className="!pt-14 sm:!pt-20">
      <SectionHead
        eyebrow="Kobocent in a minute"
        title={<>Money should move <span className="text-terracotta italic">like a message</span></>}
        body="Buy digital dollars with local currency, send them across borders, and spend them at home. Here is the whole idea in under a minute."
      />
      <div className="mt-10 mx-auto w-full max-w-[960px]">
        <VideoPlayer file="launch" title="Kobocent in a minute" landscape className="!rounded-[28px]" />
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="#watch" className="btn-primary inline-flex items-center justify-center gap-2 min-h-[48px] px-6 w-full sm:w-auto">
            Explore product videos <span aria-hidden>↓</span>
          </a>
          <a href="/videos" className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl border border-terracotta text-terracotta font-semibold text-[14px] hover:bg-terracotta hover:text-white transition-colors w-full sm:w-auto">
            All walkthroughs <span aria-hidden>→</span>
          </a>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
    </Section>
  );
}
