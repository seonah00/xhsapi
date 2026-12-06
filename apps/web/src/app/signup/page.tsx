import Link from 'next/link';
import { btn, Card, ErrorNotice, input, label } from '@/components/ui';
import { supabaseAuthEnabled } from '@/server/env';
import { registerStudent } from './actions';

export const metadata={title:'수강생 회원가입'};
export default async function Signup({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const {error}=await searchParams;
  const enabled=supabaseAuthEnabled();
  return <main className="mx-auto max-w-md px-4 py-10">
    <h1 className="text-2xl font-bold">수강생 회원가입</h1>
    <p className="mt-2 text-sm text-muted">수강 기수와 이름을 입력하고 시작하세요. 이메일 인증은 필요하지 않습니다.</p>
    <div className="mt-6"><ErrorNotice message={error}/><Card>
      {enabled ? <form action={registerStudent} className="space-y-4">
        <div><label htmlFor="name" className={label}>이름</label><input id="name" name="name" autoComplete="name" required maxLength={80} className={input}/></div>
        <div><label htmlFor="cohort" className={label}>수강 기수</label><input id="cohort" name="cohort" type="number" inputMode="numeric" min={1} max={999} step={1} placeholder="예: 3" required className={input}/></div>
        <div><label htmlFor="email" className={label}>이메일</label><input id="email" name="email" type="email" autoComplete="username" required maxLength={200} className={input}/></div>
        <div><label htmlFor="password" className={label}>비밀번호 (10자 이상)</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required className={input}/></div>
        <div><label htmlFor="confirm" className={label}>비밀번호 확인</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} maxLength={72} required className={input}/></div>
        <button className={`${btn.primary} w-full`}>회원가입</button>
      </form>:<p>현재 회원가입을 이용할 수 없습니다. 관리자에게 문의해 주세요.</p>}
      <p className="mt-4 text-sm">이미 계정이 있나요? <Link href="/login" className="underline">로그인</Link></p>
    </Card></div>
  </main>;
}
