import {it,expect,afterAll} from 'vitest';
import {randomUUID} from 'node:crypto';
import {getNoteKoreanGuide,saveNoteKoreanGuide,type Ctx} from '@xhs/core';
import {admin,asUser,pool,U,ORG1,ORG2} from './db.ts';
const user=<T>(uid:string,fn:(ctx:Ctx)=>Promise<T>,orgId=ORG1,mode:'mock'|'live'='mock')=>asUser(uid,db=>fn({db,uid,orgId,mode,role:uid===U.admin||uid===U.admin2?'org_admin':'student'}));
afterAll(()=>pool.end());
it('keeps drafts private, enforces review and revision, hides stale explanations and isolates organizations/modes',async()=>{
 const id=randomUUID();
 await admin(db=>db.query(`insert into notes(id,org_id,provider,platform_note_id,data_mode,canonical_url,title,body_excerpt,provenance) values($1::uuid,$2,'mock',$1::uuid::text,'mock','https://demo.invalid/note','咖啡','周末喝咖啡','{}')`,[id,ORG1]));
 try {
  const start=await user(U.admin,ctx=>getNoteKoreanGuide(ctx,id));
  const data={noteId:id,sourceHash:start.sourceHash,revision:0,titleKo:'커피',summaryKo:'주말에 커피를 마신 기록입니다.',takeawayKo:'주말이라는 상황을 제시합니다.',ideaKo:'내 주말 경험으로 바꿔 보세요.',publish:false,reviewed:false};
  await expect(user(U.studentA,ctx=>saveNoteKoreanGuide(ctx,data))).rejects.toMatchObject({code:'FORBIDDEN'});
  await user(U.admin,ctx=>saveNoteKoreanGuide(ctx,data));
  expect((await user(U.studentA,ctx=>getNoteKoreanGuide(ctx,id))).guide).toBeNull();
  expect((await asUser(U.studentA,db=>db.query('select * from note_korean_guides where note_id=$1',[id]))).rowCount).toBe(0);
  await expect(user(U.admin,ctx=>saveNoteKoreanGuide(ctx,{...data,revision:1,publish:true}))).rejects.toThrow();
  await user(U.admin,ctx=>saveNoteKoreanGuide(ctx,{...data,revision:1,publish:true,reviewed:true}));
  expect((await user(U.studentA,ctx=>getNoteKoreanGuide(ctx,id))).guide?.titleKo).toBe('커피');
  await expect(user(U.admin,ctx=>saveNoteKoreanGuide(ctx,{...data,revision:1}))).rejects.toMatchObject({code:'CONFLICT'});
  await expect(user(U.admin2,ctx=>getNoteKoreanGuide(ctx,id),ORG2)).rejects.toMatchObject({code:'NOT_FOUND'});
  await expect(user(U.admin,ctx=>getNoteKoreanGuide(ctx,id),ORG1,'live')).rejects.toMatchObject({code:'NOT_FOUND'});
  await admin(db=>db.query('update notes set body_excerpt=$2 where id=$1',[id,'新内容']));
  expect((await user(U.studentA,ctx=>getNoteKoreanGuide(ctx,id))).guide).toBeNull();
  await expect(user(U.admin,ctx=>saveNoteKoreanGuide(ctx,{...data,revision:2}))).rejects.toMatchObject({code:'CONFLICT'});
  const latest=await user(U.admin,ctx=>getNoteKoreanGuide(ctx,id));
  await user(U.admin,ctx=>saveNoteKoreanGuide(ctx,{...data,sourceHash:latest.sourceHash,revision:2}));
  expect((await user(U.studentA,ctx=>getNoteKoreanGuide(ctx,id))).guide).toBeNull();
 } finally {await admin(db=>db.query('delete from notes where id=$1',[id]));}
});
