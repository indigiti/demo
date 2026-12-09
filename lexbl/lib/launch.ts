import config from '@/data/launch.json';
export const launch=config;
export const liveIntake=process.env.NEXT_PUBLIC_LIVE_INTAKE==='true'&&process.env.NEXT_PUBLIC_INDEXABLE==='true'&&launch.liveIntakeApproved&&launch.productionReleaseApproved&&launch.commercialClaimsApproved&&launch.editorialApproved&&launch.assetRightsApproved&&!!launch.privacyNotice&&!!launch.privacyVersion&&!!launch.officialEmail;
if(process.env.NEXT_PUBLIC_LIVE_INTAKE==='true'&&!liveIntake)throw Error('Live intake requires approved production configuration');
export const analyticsId=launch.analyticsEnabled&&launch.productionReleaseApproved&&/^G-[A-Z0-9]{4,20}$/.test(launch.ga4MeasurementId)&&process.env.NEXT_PUBLIC_INDEXABLE==='true'?launch.ga4MeasurementId:'';
export const brochurePath=launch.brochureApproved&&/^\/media\/[a-zA-Z0-9_-]+\.pdf$/.test(launch.brochurePath)?launch.brochurePath:'';
