import test from 'node:test';
import assert from 'node:assert/strict';
import {actors as a,start,hash} from '../web/engine.mjs';
const x=hash('first'),y=hash('next'),zero='0x'+'0'.repeat(64);
const deny=async (vm,error,...args)=>{
 const n=vm.history.length;
 await assert.rejects(vm.send(...args),{message:error});
 assert.equal(vm.history.length,n);
};
test('MemberPass blocks non-curators, duplicates, approvals and movement',async()=>{
 const v=await start('member-pass');
 await deny(v,'CuratorOnly',1,'grant',a[1]);
 await v.send(0,'grant',a[1]);
 await deny(v,'InvalidHolder',0,'grant',a[1]);
 await deny(v,'NonTransferable',1,'approve',a[2],1);
 await deny(v,'NonTransferable',1,'setApprovalForAll',a[2],true);
 await deny(v,'NonTransferable',1,'transferFrom',a[1],a[2],1);
 await deny(v,'NonTransferable',1,'safeTransferFrom(address,address,uint256)',a[1],a[2],1);
 await deny(v,'CuratorOnly',1,'revoke',a[1],1);
 await v.send(0,'revoke',a[1],1);
 await v.send(0,'grant',a[1]);
 await deny(v,'WrongPass',0,'revoke',a[1],1);
 assert.equal(await v.read('ownerOf',2),a[1]);
});
