import {base} from '@/lib/site';
import registry from '@/data/article-media.json';
import sourceLibrary from '@/data/editorial-photo-library.json';
import ArticleEffects from './article-effects';
type Stock={provider:string;id:string|number;source:string;author:string;alt:string;file:string;approved:boolean;reviewer:string;reviewedAt:string;rightsNote:string};
type Photo={file:string;source:string;alt:string;rights:string;kind:string;sourceSection:string};
type Context={asset:string;after:number};
export type ArticleMedia={title:string;motif:string;query:string;steps:string[];evidence:string[];photo:string;featured:string;stock:Stock|null;context:Context[];takeaway:string;qualityNote:string};
const media:Record<string,ArticleMedia>=registry;
const library:Record<string,Photo>=sourceLibrary;
export function articleMedia(slug:string){return media[slug]}
export const mediaPath=(slug:string,kind='hero',width=1200,format='webp')=>'/media/editorial/'+slug+'-'+kind+'-'+width+'.'+format;
export function ArticleFigure({slug,kind='hero',card=false}:{slug:string;kind?:'hero'|'flow'|'evidence';card?:boolean}){
 const m=articleMedia(slug);if(!m)return null;const hero=kind==='hero';const selected=hero?library[m.featured]:undefined;const alt=hero?(m.stock?.alt||selected?.alt||m.title+' — original editorial illustration'):kind==='flow'?'Planning sequence: '+m.steps.join(', '):'Evidence to review: '+m.evidence.join(', ');
 const caption=hero?(m.stock?'Illustrative stock photo by '+m.stock.author+' on '+(m.stock.provider==='pixabay'?'Pixabay':'Pexels')+'. Not a Lexicon facility or endorsement.':selected?'Existing Lexicon school photograph — institutional context, not a licensed partner or proposed project.':'Original LexBL editorial illustration.'):kind==='flow'?'Illustrative planning sequence; not a prescribed approval process.':'Planning evidence checklist; confirm applicable requirements.';
 const ratio=hero?675:kind==='flow'?520:500;const widths=hero?[640,1200,1600]:[640,1200];const sources=(format:string)=>widths.map(w=>base+mediaPath(slug,kind,w,format)+' '+w+'w').join(', ');const sizes=card?'(max-width: 767px) 100vw, 240px':'(max-width: 767px) 100vw, 900px';
 return <figure className={'article-figure'+(card?' article-figure-card':'')+(hero?' article-featured':'')+(!card&&!hero?' editorial-reveal':'')}><div className="article-media-frame"><picture><source type="image/avif" srcSet={sources('avif')} sizes={sizes}/><img src={base+mediaPath(slug,kind,640)} srcSet={sources('webp')} sizes={sizes} width={1200} height={ratio} alt={card?'':alt} loading={hero&&!card?'eager':'lazy'} fetchPriority={hero&&!card?'high':undefined} decoding="async"/></picture></div>{!card&&<figcaption>{caption}{hero&&(m.stock||selected)&&<> <a href={(m.stock||selected)!.source} rel="noopener noreferrer">Photo source</a></>}</figcaption>}{hero&&!card&&<ArticleEffects/>}</figure>
}
export function ContextPhoto({slug,index=0}:{slug:string;index?:number}){const m=articleMedia(slug),asset=m?.context?.[index]?.asset,p=asset?library[asset]:undefined;if(!p)return <ArticleFigure slug={slug} kind="evidence"/>;const path=(w:number,ext:string)=>base+'/media/editorial/photo-'+asset+'-'+w+'.'+ext;return <figure className="article-figure article-context-photo editorial-reveal"><div className="article-media-frame"><picture><source type="image/avif" srcSet={path(320,'avif')+' 320w, '+path(640,'avif')+' 640w, '+path(1200,'avif')+' 1200w'} sizes="(max-width: 767px) 90vw, 640px"/><img src={path(640,'webp')} width={640} height={420} alt={p.alt} loading="lazy" decoding="async"/></picture></div><figcaption>{p.alt}. Existing school context, not evidence of a proposed project's facilities, costs or approval. <a href={p.source} rel="noopener noreferrer">Photo source</a></figcaption></figure>}
