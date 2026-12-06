import 'server-only';
import { withService } from './db.ts';

// This school alone accepts public registration. Never accept an org or role from the form.
const SCHOOL_ORG = 'e28e2bcf-545d-4eeb-b19c-84877a83f331';

/** Called only after creating an account or authenticating its password. */
export async function enrollStudent(uid:string, cohortNumber:string) {
  if (!/^[1-9][0-9]{0,2}$/.test(cohortNumber)) throw new Error('INVALID_COHORT');
  await withService(async db => {
    // Serialize first-time cohort creation; status changes cannot race enrollment.
    const org = await db.query(`select id from organizations where id=$1 and status='active' for update`, [SCHOOL_ORG]);
    if (!org.rowCount) throw new Error('ORG_UNAVAILABLE');
    const existing = await db.query(`select id from memberships where user_id=$1 limit 1`, [uid]);
    if (existing.rowCount) throw new Error('ALREADY_MEMBER');
    const name = `${Number(cohortNumber)}기`;
    let cohort = await db.query<{id:string;status:string}>(`select id,status from cohorts where org_id=$1 and name=$2 order by created_at limit 1 for update`, [SCHOOL_ORG,name]);
    if (cohort.rowCount && cohort.rows[0]!.status !== 'active') throw new Error('COHORT_UNAVAILABLE');
    if (!cohort.rowCount) cohort = await db.query(`insert into cohorts (org_id,name) values ($1,$2) returning id,status`, [SCHOOL_ORG,name]);
    const cohortId = cohort.rows[0]!.id;
    await db.query(`insert into memberships (org_id,user_id,role) values ($1,$2,'student')`, [SCHOOL_ORG,uid]);
    await db.query(`insert into cohort_members (org_id,cohort_id,user_id,role) values ($1,$2,$3,'student')`, [SCHOOL_ORG,cohortId,uid]);
    await db.query(`insert into audit_events (org_id,actor_id,action,target_type,target_id,redacted_metadata)
      values ($1,$2,'student.self_registered','cohort',$3,'{"email_ownership_verified":false}'::jsonb)`, [SCHOOL_ORG,uid,cohortId]);
  });
}

export async function isUnenrolled(uid:string) {
  return withService(async db => !(await db.query('select id from memberships where user_id=$1 limit 1',[uid])).rowCount);
}
