import {test,expect} from '@playwright/test';
test('reviewed Korean explanation remains readable with a failed cover on mobile',async({page,context})=>{
 const {default:pg}=await import('pg');const db=new pg.Pool({connectionString:process.env.DATABASE_URL});
 const {randomUUID}=await import('node:crypto');const id=randomUUID(),org='00000000-0000-4000-b000-000000000001';
 const cover='https://sns-i10.rednotecdn.com/korean-guide-fixture.jpg';
 await db.query(`insert into notes(id,org_id,provider,platform_note_id,data_mode,canonical_url,title,body_excerpt,cover_url,provenance) values($1::uuid,$2,'mock',$1::uuid::text,'mock','https://demo.invalid/note','咖啡','周末喝咖啡',$3,'{}')`,[id,org,cover]);
 try {
  await context.route(cover,r=>r.abort());
  await page.setViewportSize({width:375,height:812});
  await page.goto('/login');await page.getByRole('button',{name:/student-a@demo\.invalid/}).click();await page.waitForURL(/\/app/);
  await page.goto(`/app/notes/${id}`);
  await expect(page.getByText('한국어 해설을 준비 중입니다.',{exact:false})).toBeVisible();
  await expect(page.getByText('한국어 해설 작성·검토 (관리자)')).toHaveCount(0);
  await page.goto('/login');await page.getByRole('button',{name:/admin@demo\.invalid/}).click();await page.waitForURL(/\/app/);
  await page.goto(`/app/notes/${id}`);await page.getByText('한국어 해설 작성·검토 (관리자)',{exact:true}).click();
  await page.getByLabel('한국어 제목',{exact:true}).fill('주말 커피');
  await page.getByRole('button',{name:'임시 저장',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'한국어 해설을 저장했습니다.'})).toBeVisible();
  if(!await page.getByLabel('한국어 제목',{exact:true}).isVisible()) await page.getByText('한국어 해설 작성·검토 (관리자)',{exact:true}).click();
  await expect(page.getByLabel('한국어 제목',{exact:true})).toHaveValue('주말 커피');
  await page.getByLabel('내용 요약 (2~3줄)',{exact:true}).fill('주말에 마신 커피를 소개합니다.');
  await page.getByLabel('참고할 점',{exact:true}).fill('상황을 구체적으로 제시합니다.');
  await page.getByLabel('내 콘텐츠에 적용할 아이디어',{exact:true}).fill('내가 방문한 카페 경험으로 바꿔 보세요.');
  await page.getByRole('checkbox',{name:'원문과 대조했고, 보지 않은 영상 내용을 추측하지 않았습니다.'}).check();
  await page.getByRole('button',{name:'검토 완료·공개',exact:true}).click();await expect(page.getByRole('heading',{name:'주말 커피'})).toBeVisible();
  await page.goto('/login');await page.getByRole('button',{name:/student-a@demo\.invalid/}).click();await page.waitForURL(/\/app/);
  await page.goto(`/app/notes/${id}`);
  await page.reload();await expect(page.getByRole('heading',{name:'주말 커피'})).toBeVisible();
  await expect(page.getByText('표지를 불러오지 못함')).toBeVisible();
  await expect(page.getByText('내가 방문한 카페 경험으로 바꿔 보세요.')).toBeVisible();
  await page.screenshot({path:'test-results/student-library/korean-explanation-mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await db.query('update notes set title=$2 where id=$1',[id,'新标题']);
  await page.reload();await expect(page.getByRole('heading',{name:'주말 커피'})).toHaveCount(0);
 } finally {await db.query('delete from notes where id=$1',[id]);await db.end();}
});
