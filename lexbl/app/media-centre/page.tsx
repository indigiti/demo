import type {Metadata} from 'next';
import Link from 'next/link';
import InstitutionVideo from '@/components/institution-video';
import {url} from '@/lib/site';
export const metadata:Metadata={title:'Lexicon media centre',description:'Discover institutional video content and partnership resources from The Lexicon Group.',alternates:{canonical:url('media-centre')}};
export default function Page(){return <><header className="interior-hero"><div className="shell"><div className="eyebrow light"><span/> Institutional media</div><h1>Lexicon Media Centre</h1><p>Explore group content and partnership resources. Campus-specific films will be added only after subject and usage approval.</p></div></header><div className="shell section-space"><InstitutionVideo/><div className="resource-links"><Link href="/brochure/">Partnership brochure</Link><Link href="/apply/">Partnership enquiry</Link><Link href="/lexicon-ecosystem/">The Lexicon Group ecosystem</Link></div></div></>}
