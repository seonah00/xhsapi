import { createHash } from 'node:crypto';
import { AppError } from '@xhs/domain';
import { z } from 'zod';
import { requireAdmin } from './admin.ts';
import { notFound, type Ctx } from './context.ts';
import { getNotes } from './discover.ts';

export const NoteKoreanGuideInput = z.object({
 noteId:z.string().uuid(), revision:z.coerce.number().int().min(0), sourceHash:z.string().regex(/^[a-f0-9]{64}$/),
 titleKo:z.string().trim().max(200), summaryKo:z.string().trim().max(800),
 takeawayKo:z.string().trim().max(500), ideaKo:z.string().trim().max(500),
 publish:z.boolean(), reviewed:z.boolean(),
}).refine(v=>!v.publish || [v.titleKo,v.summaryKo,v.takeawayKo,v.ideaKo].every(Boolean),{message:'공개하려면 모든 해설 항목을 작성해 주세요.'}).refine(v=>!v.publish || v.reviewed,{message:'공개하려면 원문과 한국어 해설을 검토해 주세요.'});
export type NoteKoreanGuide = {
 titleKo:string; summaryKo:string; takeawayKo:string; ideaKo:string;
 sourceHash:string; published:boolean; revision:number;
};
export function noteTextHash(note:{title:string|null;bodyExcerpt:string|null}) {
 return createHash('sha256').update(JSON.stringify([note.title,note.bodyExcerpt])).digest('hex');
}
async function source(ctx:Ctx,id:string) {
 const note=(await getNotes(ctx,[id]))[0];
 if(!note || note.dataMode!==ctx.mode) notFound();
 return noteTextHash(note);
}
export async function getNoteKoreanGuide(ctx:Ctx,id:string) {
 const sourceHash=await source(ctx,id);
 const row=(await ctx.db.query<NoteKoreanGuide>(`select title_ko as "titleKo",summary_ko as "summaryKo",takeaway_ko as "takeawayKo",idea_ko as "ideaKo",source_hash as "sourceHash",published,revision from note_korean_guides where note_id=$1 and org_id=$2`,[id,ctx.orgId])).rows[0]??null;
 const stale=!!row && row.sourceHash!==sourceHash;
 return {sourceHash,stale,guide:ctx.role==='org_admin' || (row?.published && !stale) ? row : null};
}
export async function saveNoteKoreanGuide(ctx:Ctx,raw:unknown) {
 requireAdmin(ctx);
 const v=NoteKoreanGuideInput.parse(raw);
 if(await source(ctx,v.noteId)!==v.sourceHash) throw new AppError('CONFLICT','게시물 내용이 변경됐습니다. 새로고침 후 해설을 다시 검토해 주세요.');
 const args=[v.noteId,ctx.orgId,v.sourceHash,v.titleKo,v.summaryKo,v.takeawayKo,v.ideaKo,v.publish];
 const r=v.revision===0
  ? await ctx.db.query(`insert into note_korean_guides(note_id,org_id,source_hash,title_ko,summary_ko,takeaway_ko,idea_ko,published) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(note_id) do nothing returning revision`,args)
  : await ctx.db.query(`update note_korean_guides set source_hash=$3,title_ko=$4,summary_ko=$5,takeaway_ko=$6,idea_ko=$7,published=$8,revision=revision+1,updated_at=now() where note_id=$1 and org_id=$2 and revision=$9 returning revision`,[...args,v.revision]);
 if(!r.rowCount) throw new AppError('CONFLICT','다른 창에서 해설이 변경됐습니다. 새로고침 후 다시 작성해 주세요.');
}
