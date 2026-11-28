import type { NoteKoreanGuide } from '@xhs/core';
import { PendingButton } from './pending-button';
import { Card, btn } from './ui';

export function NoteKoreanExplanation({guide,stale}:{guide:NoteKoreanGuide|null;stale:boolean}) {
 return <Card><section aria-labelledby="korean-explanation" className="space-y-4">
  <h2 id="korean-explanation" className="text-lg font-semibold">한국어로 살펴보기</h2>
  {guide?.published && !stale ? <>
   <h3 className="text-xl font-semibold break-words">{guide.titleKo}</h3>
   <p className="whitespace-pre-wrap break-words">{guide.summaryKo}</p>
   <dl className="space-y-3"><div><dt className="font-semibold">참고할 점</dt><dd className="mt-1 whitespace-pre-wrap break-words">{guide.takeawayKo}</dd></div>
   <div><dt className="font-semibold">내 콘텐츠에 적용하기</dt><dd className="mt-1 whitespace-pre-wrap break-words">{guide.ideaKo}</dd></div></dl>
   <p className="text-xs text-muted">저장된 제목·본문을 바탕으로 검토한 해설입니다. 영상 전체·음성·화면 속 글자를 분석한 내용은 아닙니다.</p>
  </> : <p className="text-sm text-muted">한국어 해설을 준비 중입니다. 아래에서 수집된 원문을 확인해 주세요.</p>}
 </section></Card>;
}
export function NoteKoreanEditor({id,sourceHash,guide,stale,action}:{id:string;sourceHash:string;guide:NoteKoreanGuide|null;stale:boolean;action:(form:FormData)=>Promise<void>}) {
 return <details className="my-5 rounded-xl border border-line p-4"><summary className="min-h-11 cursor-pointer py-2 font-semibold">한국어 해설 작성·검토 (관리자)</summary>
  <form action={action} className="mt-3 space-y-4">
   <input type="hidden" name="noteId" value={id}/><input type="hidden" name="sourceHash" value={sourceHash}/><input type="hidden" name="revision" value={guide?.revision??0}/>
   <p className="text-sm text-muted">실제 제목·본문에 근거해 간단히 작성하세요. AI 자동 호출은 실행하지 않습니다. 임시 저장하면 기존 공개 해설도 비공개로 전환됩니다.</p>
   {stale && <p role="alert" className="text-sm text-warn">원문 내용이 변경되어 공개 해설을 숨겼습니다. 수정한 원문과 대조해 다시 검토하세요.</p>}
   {([['titleKo','한국어 제목',200,guide?.titleKo],['summaryKo','내용 요약 (2~3줄)',800,guide?.summaryKo],['takeawayKo','참고할 점',500,guide?.takeawayKo],['ideaKo','내 콘텐츠에 적용할 아이디어',500,guide?.ideaKo]] as const).map(([name,label,max,value])=><div key={name}><label htmlFor={`explanation-${name}`} className="block text-sm font-medium">{label}</label><textarea id={`explanation-${name}`} name={name} maxLength={max} required defaultValue={value??''} rows={name==='summaryKo'?3:2} className="mt-1 block min-h-11 w-full rounded-xl border border-line bg-surface p-3 text-base"/></div>)}
   <label className="flex min-h-11 items-center gap-3 text-sm"><input name="reviewed" type="checkbox" className="size-5"/>원문과 대조했고, 보지 않은 영상 내용을 추측하지 않았습니다.</label>
   <div className="flex flex-wrap gap-2"><PendingButton name="intent" value="draft" formNoValidate className={btn.secondary}>임시 저장</PendingButton><PendingButton name="intent" value="publish" className={btn.primary}>검토 완료·공개</PendingButton></div>
  </form>
 </details>;
}
