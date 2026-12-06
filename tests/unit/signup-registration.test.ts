import { beforeEach, expect, it, vi } from 'vitest';
vi.mock('../../apps/web/node_modules/server-only',()=>({}));
const {query}=vi.hoisted(()=>({query:vi.fn()}));
vi.mock('../../apps/web/src/server/db',()=>({withService:async(fn:(db:unknown)=>unknown)=>fn({query})}));
import { enrollStudent } from '../../apps/web/src/server/registration.ts';

beforeEach(()=>query.mockReset());
it('never accepts an invalid cohort or performs SQL for it', async()=>{
  await expect(enrollStudent('user','1;drop table cohorts')).rejects.toThrow('INVALID_COHORT');
  expect(query).not.toHaveBeenCalled();
});
it('assigns only student membership and creates a normalized cohort',async()=>{
  query.mockResolvedValueOnce({rowCount:1}).mockResolvedValueOnce({rowCount:0})
    .mockResolvedValueOnce({rowCount:0}).mockResolvedValueOnce({rowCount:1,rows:[{id:'cohort',status:'active'}]})
    .mockResolvedValue({rowCount:1});
  await enrollStudent('user','3');
  expect(query.mock.calls[2]![1]).toEqual(['e28e2bcf-545d-4eeb-b19c-84877a83f331','3기']);
  expect(query.mock.calls[4]![0]).toContain("'student'");
  expect(query.mock.calls[5]![0]).toContain("'student'");
});
it('does not reactivate suspended membership or archived cohort',async()=>{
  query.mockResolvedValueOnce({rowCount:1}).mockResolvedValueOnce({rowCount:1});
  await expect(enrollStudent('user','3')).rejects.toThrow('ALREADY_MEMBER');
  expect(query).toHaveBeenCalledTimes(2);
  query.mockReset().mockResolvedValueOnce({rowCount:1}).mockResolvedValueOnce({rowCount:0}).mockResolvedValueOnce({rowCount:1,rows:[{id:'c',status:'archived'}]});
  await expect(enrollStudent('user','3')).rejects.toThrow('COHORT_UNAVAILABLE');
  expect(query).toHaveBeenCalledTimes(3);
});
it('refuses inactive organizations',async()=>{
  query.mockResolvedValueOnce({rowCount:0});
  await expect(enrollStudent('user','3')).rejects.toThrow('ORG_UNAVAILABLE');
  expect(query).toHaveBeenCalledTimes(1);
});
