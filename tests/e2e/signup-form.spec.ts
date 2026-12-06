import {test,expect} from '@playwright/test';

test('public signup fields and password validation @supabase',async({page})=>{
  for(const width of [1280,360]) {
    await page.setViewportSize({width,height:850});
    await page.goto('/login');
    await page.getByRole('link',{name:'수강생 회원가입'}).click();
    await expect(page.getByRole('heading',{name:'수강생 회원가입'})).toBeVisible();
    await page.getByLabel('이름',{exact:true}).fill('테스트 수강생');
    await page.getByLabel('수강 기수').fill('3');
    await page.getByLabel('이메일',{exact:true}).fill('student@example.invalid');
    await page.getByLabel('비밀번호 (10자 이상)',{exact:true}).fill('Safe-Password-123!');
    await page.getByLabel('비밀번호 확인',{exact:true}).fill('Different-Password!');
    await page.getByRole('button',{name:'회원가입',exact:true}).click();
    await expect(page.getByRole('alert').filter({hasText:'비밀번호 확인이 일치하지 않습니다.'})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await page.getByRole('link',{name:'로그인',exact:true}).click();
    await expect(page.getByRole('button',{name:'로그인',exact:true})).toBeVisible();
  }
});
