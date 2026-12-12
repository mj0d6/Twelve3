import { createFileRoute, notFound } from '@tanstack/react-router';
import { StageScreen } from '@/components/cpf/stages';
import { pageHead, stages } from '@/lib/cpf-store';
export const Route=createFileRoute('/stage/$id')({beforeLoad:({params})=>{if(!/^(0[1-9]|1[0-2])$/.test(params.id))throw notFound();},head:({params})=>pageHead(stages[Number(params.id)-1]?.[0]??'الدورة التشغيلية'),component:StagePage,notFoundComponent:()=> <div className="cpf-panel"><h1>المرحلة غير موجودة</h1><p>اختر مرحلة من 01 إلى 12 من الشريط أعلاه.</p></div>});
function StagePage(){const {id}=Route.useParams();return <StageScreen id={Number(id)}/>;}