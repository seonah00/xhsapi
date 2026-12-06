import { expect, it, vi } from 'vitest';
import { SupabaseAuth } from '../../packages/core/src/supabase.ts';

it('creates a password account without sending verification mail and stores the name', async () => {
  const fetcher=vi.fn(async()=>new Response(JSON.stringify({id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}),{status:201}));
  const auth=new SupabaseAuth('https://auth.example.invalid','public','secret',fetcher);
  await auth.createUser('student@example.invalid','Safe-Password-123!','홍길동');
  expect(fetcher).toHaveBeenCalledTimes(1);
  const call=fetcher.mock.calls[0] as unknown as [string,RequestInit];
  expect(call[0]).toBe('https://auth.example.invalid/auth/v1/admin/users');
  expect(JSON.parse(call[1].body as string)).toEqual({email:'student@example.invalid',password:'Safe-Password-123!',email_confirm:true,user_metadata:{full_name:'홍길동'}});
});
it('does not silently accept duplicate or failed account creation', async () => {
  for(const [status,kind] of [[422,'email_taken'],[500,'unavailable']] as const) {
    const auth=new SupabaseAuth('https://auth.example.invalid','public','secret',async()=>new Response('{}',{status}));
    await expect(auth.createUser('student@example.invalid','Safe-Password-123!')).rejects.toMatchObject({kind});
  }
});
