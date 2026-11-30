'use client';

import {useLanguage} from './i18n';

/** SVG titles need one text child. Keep localization outside their text node. */
export function ChartValueTitle({label,count,percentage}:{label:string;count:number;percentage:number}) {
 const {locale}=useLanguage();
 const formatted=new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(percentage);
 return <title>{`${label} : ${count} (${formatted} %)`}</title>;
}
