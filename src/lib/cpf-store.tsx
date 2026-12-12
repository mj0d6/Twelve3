import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export const stages = [
  ['استلام البيانات','Data Intake'], ['توحيد المصادر','Data Unification'],
  ['بناء الفهم','Customer Understanding'], ['تحليل أبعاد العميل','Dimensions Analysis'],
  ['مطابقة الشخصية','Persona Matching'], ['درجة الشخصية','Persona Score'],
  ['التحقق من الجاهزية','Decision Readiness'], ['محرك القرار','Decision Engine'],
  ['أفضل إجراء تحصيلي تالي','Next Best Action'], ['التنفيذ','Execution'],
  ['قياس النتائج','Outcome Measurement'], ['التعلم والتحديث','Learning & Update'],
] as const;
export const dimensions = ['القدرة المالية','الالتزام بالسداد','التواصل والاستجابة','التعقيد والحساسية','الوضع القانوني','القنوات المفضلة','احتمالية التعاون'];
export const dimensionEnglish = ['Financial Capability','Payment Commitment','Communication & Response','Complexity & Sensitivity','Legal Status','Preferred Channels','Cooperation Likelihood'];
export const personas = [
 ['قادر ومتفاعل','Able & Engaged'], ['مقيد مع تفاعل','Constrained – Engaged'],
 ['قادر بالتزام منخفض','Able – Low Commitment'], ['صعب الوصول','Hard-to-Reach'],
 ['متجاوب رقميًا','Digitally Responsive'], ['قائم على النزاع','Dispute-Led'],
 ['عالي التعقيد','High-Complexity'], ['غير مؤكد','Uncertain'],
];
export const sourceNames = ['Intellect','Cisco','Core Banking','SAMA','NAJIZ','Court','External'];
export const sourceArabic = ['نظام المتابعة والتحصيل','نظام الاتصالات','النظام المصرفي الأساسي','بيانات ساما','منصة ناجز القضائية','البيانات القضائية','مصادر خارجية'];
export const readinessLabels = ['اكتمال بيانات العميل','القدرة المالية','الالتزام بالسداد','الاستجابة والتواصل','التحقق من الوضع القانوني','ملاءمة التوقيت','تأكيد قناة التواصل'];
export const executionLabels = ['التواصل مع العميل','عرض الحل المقترح','تطبيق الخصم المعتمد','تأكيد الاتفاق','تحديد موعد السداد','تحديث الحالة في النظام'];
export const defaults = {
 name:'سالم بن فهد العتيبي', identity:'1045236789', customer:'1004587321', account:'00001234567890', phone:'0500000000', product:'قرض شخصي', debt:'82450', freezeDate:'2024-05-01', debtAgeOverride:'', employment:'موظف قطاع خاص', salary:'9500', salaryTransfer:'نعم', otherBank:'لا', unarchived:'لا', caseExists:'لا يوجد', caseNumber:'', court:'', frozenFunds:'لا', sibel:'لا', sibelNumber:'', sibelType:'', sibelDate:'', channel:'واتساب', bestTime:'من 10 ص إلى 2 م', summary:'عميل لديه قدرة مالية جيدة، متجاوب مع القنوات الرقمية، ولا توجد قضية نشطة.', capability:'72', obligations:'64', commitment:'58', response:'83', profileCompleteness:'92.6', dimensionsOverride:'67.8', personaOverride:'', scoreOverride:'88.7', readinessOverride:'85', action:'تسوية مع خصم', discount:'25', settlementOverride:'', rationale:'جاهزية عالية + تفاعل جيد + عمر دين مناسب', actionDate:'', executionStatus:'لم يبدأ', executionDate:'', executionDuration:'00:12:36', collector:'المحصل الرقمي – D1-03', collected:'61837.50', collectionRateOverride:'', collectionDays:'2', completion:'88.7', ease:'92', beforeRate:'66', beforeAmount:'46700', beforeDays:'5.8', learningNotes:'', accuracyImprovement:'4.6', completionImprovement:'6.8', modelStatus:'لم يُحدّث', contactDate:'', contactTime:'', contactType:'اتصال هاتفي', reached:'نعم', contactResult:'تم الرد', contactSource:'إدخال يدوي', contactDuration:'00:02:36', contactNotes:'', promiseAmount:'', promiseDate:'', promiseStatus:'قائم', learningFeedback:'', behaviorChange:'',
};
export type Values = typeof defaults;
export type FieldKey = keyof Values;
export type ContactRecord = { id:string; date:string; time:string; channel:string; result:string; reached:string; notes:string; duration:string };
export type PromiseRecord = {id:string; amount:string; date:string; registered:string; status:string; notes:string};
export type CpfCase = { presentation?: Record<number,Record<string,string>>; values:Values; dimensions:number[]; matches:number[]; weights:number[]; scores:number[]; checks:boolean[]; steps:boolean[]; sources:{enabled:boolean; records:number; quality:number}[]; contacts:ContactRecord[]; promises:PromiseRecord[]; cycle:number };
export function freshCase():CpfCase { return { values:{...Object.fromEntries(Object.keys(defaults).map(k=>[k,''])) as Values,executionStatus:'لم يبدأ',modelStatus:'لم يُحدّث'}, dimensions:Array(7).fill(0),matches:Array(8).fill(0),weights:[20,20,20,15,15,10],scores:Array(6).fill(0),checks:Array(7).fill(false),steps:Array(6).fill(false),sources:sourceNames.map(()=>({enabled:false,records:0,quality:0})),contacts:[],promises:[],cycle:1,presentation:{} }; }
export const num = (s:string|number) => Number.isFinite(Number(s)) ? Number(s) : 0;
export const clamp = (n:number,min=0,max=100) => Math.min(max,Math.max(min,n));
export const money = (s:string|number) => new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(num(s));
export function afterDiscount(debt:number,discount:number) { return Math.round(Math.max(0,debt)*(1-clamp(discount)/100)*100)/100; }
export function collectionRate(debt:number,collected:number) { return debt>0 ? Math.round(Math.max(0,collected)/debt*1000)/10 : 0; }
export function readiness(checks:boolean[]) { return checks.length ? Math.round(checks.filter(Boolean).length/checks.length*1000)/10 : 0; }
export function topPersona(matches:number[]) { return Math.max(0,matches.indexOf(Math.max(...matches))); }
export function weightedScore(scores:number[],weights:number[]) { const total=weights.reduce((a,b)=>a+b,0); return total ? Math.round(scores.reduce((sum,s,i)=>sum+s*(weights[i]??0),0)/total*10)/10 : 0; }
export function debtAge(date:string,now:Date) { const start=new Date(`${date}T00:00:00`); if (!Number.isFinite(start.getTime())) return 'غير محدد'; const years=Math.max(0,(now.getTime()-start.getTime())/(365.25*86400000)); return years<1?'أقل من سنة':years<2?'1–2 سنة':years<3?'2–3 سنوات':years<5?'3–5 سنوات':'أكثر من 5 سنوات'; }
export function derive(c:CpfCase) { const v=c.values; return { settlement:v.settlementOverride!==''?num(v.settlementOverride):afterDiscount(num(v.debt),num(v.discount)), rate:v.collectionRateOverride!==''?num(v.collectionRateOverride):collectionRate(num(v.debt),num(v.collected)), ready:v.readinessOverride!==''?num(v.readinessOverride):readiness(c.checks), persona:v.personaOverride!==''?num(v.personaOverride):topPersona(c.matches), score:v.scoreOverride!==''?num(v.scoreOverride):weightedScore(c.scores,c.weights), dimensions:v.dimensionsOverride!==''?num(v.dimensionsOverride):Math.round(c.dimensions.reduce((a,b)=>a+b,0)/Math.max(1,c.dimensions.length)*10)/10 }; }
const Context=createContext<{data:CpfCase;setData:React.Dispatch<React.SetStateAction<CpfCase>>;set:(key:FieldKey,value:string)=>void; save:()=>boolean; reset:()=>void; ready:boolean; notice:string; notify:(s:string)=>void}|null>(null);
const STORAGE='cpf-interactive-case-v1';
function restore(raw:string):CpfCase { const parsed:unknown=JSON.parse(raw); if(!parsed || typeof parsed!=='object') throw new Error('invalid'); const c=parsed as CpfCase; const base=freshCase(); if(!c.values || !Array.isArray(c.contacts)||!Array.isArray(c.promises)) throw new Error('invalid'); return {...base,...c,values:{...base.values,...c.values},dimensions:validNumbers(c.dimensions,7)?c.dimensions:base.dimensions,matches:validNumbers(c.matches,8)?c.matches:base.matches,weights:validNumbers(c.weights,6)?c.weights:base.weights,scores:validNumbers(c.scores,6)?c.scores:base.scores,checks:Array.isArray(c.checks)&&c.checks.length===7?c.checks.map(Boolean):base.checks,steps:Array.isArray(c.steps)&&c.steps.length===6?c.steps.map(Boolean):base.steps,sources:Array.isArray(c.sources)&&c.sources.length===7?c.sources:base.sources}; }
function validNumbers(a:unknown,n:number):a is number[] { return Array.isArray(a)&&a.length===n&&a.every(v=>typeof v==='number'&&Number.isFinite(v)); }
export function CpfProvider({children}:{children:ReactNode}) { const [data,setData]=useState<CpfCase>(freshCase); const [ready,setReady]=useState(false);const [notice,notify]=useState('');
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE);if(raw)setData(restore(raw));}catch{notify('تعذّر استعادة البيانات المحفوظة. يمكنك متابعة العمل وحفظها من جديد.');}setReady(true);},[]);
 const set=(key:FieldKey,value:string)=>{setData(c=>({...c,values:{...c.values,[key]:value}}));notify('تعديلات غير محفوظة');};
 const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(data));notify('تم حفظ التعديلات على هذا الجهاز');return true;}catch{notify('تعذّر الحفظ على هذا الجهاز. تحقق من سماح المتصفح بالتخزين.');return false;}};
 const reset=()=>{const next=freshCase();setData(next);try{localStorage.setItem(STORAGE,JSON.stringify(next));notify('تمت إعادة البيانات الافتراضية');}catch{notify('تمت إعادة الضبط، لكن تعذّر حفظها على الجهاز');}};
 return <Context.Provider value={{data,setData,set,save,reset,ready,notice,notify}}>{children}</Context.Provider>;
}
export function useCpf(){const c=useContext(Context);if(!c)throw new Error('CpfProvider missing');return c;}
export function pageHead(title:string) { const description='منصة ريفانس المالية لإدارة دورة التحصيل وتحليل شخصيات العملاء — CPF V2.0';return {meta:[{title:`${title} | ريفانس المالية — CPF`},{name:'description',content:description},{property:'og:title',content:`${title} | CPF V2.0`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}; }