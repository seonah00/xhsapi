'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { AuthError, passwordProblem } from '@xhs/core';
import { supabaseAuthEnabled } from '@/server/env';
import { supabaseAuth, tooManyAttempts } from '@/server/supabase';
import { enrollStudent, isUnenrolled } from '@/server/registration';

function fail(message:string):never { redirect('/signup?error='+encodeURIComponent(message)); }

export async function registerStudent(form:FormData) {
  if (!supabaseAuthEnabled()) fail('현재 회원가입을 이용할 수 없습니다.');
  const parsed=z.object({name:z.string().trim().min(1).max(80),email:z.string().trim().toLowerCase().email().max(200),cohort:z.string().regex(/^[1-9][0-9]{0,2}$/),password:z.string().max(200),confirm:z.string().max(200)}).safeParse({name:form.get('name'),email:form.get('email'),cohort:form.get('cohort'),password:form.get('password'),confirm:form.get('confirm')});
  if (!parsed.success) fail('이름·기수·이메일·비밀번호를 확인하세요.');
  const d=parsed.data;
  if(d.password!==d.confirm) fail('비밀번호 확인이 일치하지 않습니다.');
  const problem=passwordProblem(d.password,d.email);
  if(problem) fail(problem);
  if(tooManyAttempts('signup:'+d.email,5) || tooManyAttempts('signup:global',300)) fail('가입 시도가 많습니다. 15분 뒤 다시 시도하세요.');
  let uid:string;
  try {
    uid=(await supabaseAuth().createUser(d.email,d.password,d.name)).userId;
  } catch(e) {
    if(e instanceof AuthError && e.kind==='email_taken') {
      // Recover an interrupted enrollment only after proving account ownership by password.
      let existing:null|{userId:string}=null;
      try { existing=await supabaseAuth().signInWithPassword(d.email,d.password); } catch { /* generic failure below */ }
      if(!existing || !(await isUnenrolled(existing.userId))) fail('이미 가입된 이메일입니다. 로그인하거나 관리자에게 문의하세요.');
      uid=existing.userId;
    } else {
    if(e instanceof AuthError && e.kind==='weak_password') fail('더 길고 복잡한 비밀번호를 사용하세요.');
    fail('계정 생성 결과를 확인하지 못했습니다. 잠시 후 같은 이메일과 비밀번호로 다시 시도하세요.');
    }
  }
  try { await enrollStudent(uid,d.cohort); }
  catch { fail('계정은 생성됐지만 기수 연결을 완료하지 못했습니다. 잠시 후 같은 이메일과 비밀번호로 다시 가입해 주세요. 문제가 계속되면 관리자에게 문의하세요.'); }
  redirect('/login?done=signup');
}
