import source from '@/data/content.json';
import facts from '@/data/public-proposition.json';
const patches:Record<string,{title?:string;description?:string;sections?:string[][]}>={
 investment:{title:'K–12 School Investment & Brand Licensing Considerations',description:facts.investmentNote,sections:[['Indicative investment',facts.investment+' is the proposed indicative new-school project range for review, not a licence fee or fixed quotation. The capital scope must be confirmed before public promotion.'],['Project requirements','Location, land, infrastructure, institutional structure and applicable permissions determine feasibility.'],['Independent investment','The partner funds the school and its operations. Licence terms, integrated STEM schedules and optional services are distinct.']]},
 leadership:{sections:[['Institutional heritage','Established in 2006; two decades of heritage as of 2026.'],...facts.leaders]},
 'educational-pillars':{title:'Four pillars. One distinctive education philosophy.',sections:facts.pillars.map(([name,description])=>[name,description])},
 'stem-education':{sections:[['Integrated ThinkerPlace STEM','Essential integrated learning capability, not an optional add-on. Programme age and grade scope require confirmation.'],['Learning areas',facts.stem.join(' · ')],['Separate implementation schedule','Hardware, deployment, training, consumables and ongoing support require an agreed commercial schedule.']]},
 'lexicon-ecosystem':{sections:facts.ecosystem.map(([name,description])=>[name,description+'. Scope and availability are subject to agreement.'])},
 process:{sections:facts.detailedJourney.map(([title,description])=>[title,description])},
 knowledge:{title:'Lexicon Brand Licensing Knowledge Centre'},
 faq:{sections:[
 ['What is Lexicon Brand Licensing?','An institutional framework for eligible promoters to obtain authorised use of the Lexicon educational identity, subject to agreement and applicable regulations.'],
 ['Can an existing school partner with Lexicon?','Existing management may explore brand alignment or transformation, subject to eligibility, due diligence and approvals.'],
 ['Does licensing grant CBSE affiliation?','No. Recognition, board affiliation and statutory permissions are independent processes.'],
 ['What is the indicative investment?',facts.investment+' is the proposed indicative new-school project range, subject to site, scope and feasibility. It is not a licence fee or fixed quotation.'],
 ['Is it the same as a school franchise?','The model focuses on institutional brand alignment, independent operations and defined contractual responsibilities.'],
 ['Does an enquiry reserve a territory?','No. It is not a reservation, approval or binding offer.'],
 ['What support is available?','Essential integrated ThinkerPlace STEM follows a separate approved schedule. Optional infrastructure, academics, recruitment, marketing, technology and operational services are separately scoped and billed.'],
 ['Can I apply without owning land?','An initial discussion may take place while a suitable location is identified; eligibility depends on land and infrastructure assessment.'],
 ['Who owns and operates the school?','The partner independently owns or controls the operating entity and retains capital, staffing, safety and statutory responsibility.'],
 ['Can I visit an existing Lexicon school?','Prospective partners may request a visit, subject to prior confirmation and campus availability.'],
 ['Is there an e-brochure?','A concept guide is available on staging; the public PDF download requires approved material.'],
 ['Are all Group services included?','No. Optional licences, collaborations and media plans require separate agreements.'],
 ['Are admissions or returns guaranteed?','No admissions, revenue, board results or approval outcomes are guaranteed.'],
 ['What documents should I prepare?','Prepare a non-confidential promoter and project brief. Do not enter sensitive documents in staging.']
 ]}
};
export default source.map(p=>p.kind==='article'?p:{...p,...patches[p.slug]});
