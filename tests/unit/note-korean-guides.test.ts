import {it,expect} from 'vitest';
import {NoteKoreanGuideInput,noteTextHash} from '@xhs/core';
it('requires review for publication, rejects incomplete explanations and fingerprints actual source text',()=>{
 const input={noteId:'00000000-0000-4000-b000-000000000001',revision:0,sourceHash:'a'.repeat(64),titleKo:'제목',summaryKo:'요약',takeawayKo:'참고',ideaKo:'아이디어',publish:true,reviewed:false};
 expect(NoteKoreanGuideInput.safeParse(input).success).toBe(false);
 expect(NoteKoreanGuideInput.safeParse({...input,reviewed:true}).success).toBe(true);
 expect(NoteKoreanGuideInput.safeParse({...input,publish:false,summaryKo:'  '}).success).toBe(true);
 expect(noteTextHash({title:'A',bodyExcerpt:null})).not.toBe(noteTextHash({title:'A',bodyExcerpt:''}));
 expect(noteTextHash({title:'A',bodyExcerpt:'B'})).not.toBe(noteTextHash({title:'A',bodyExcerpt:'C'}));
});
