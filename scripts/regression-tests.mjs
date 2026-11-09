import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
const source = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
function load(code, imports, globals = {}) {
 const output = ts.transpileModule(code, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports = {};
 vm.runInNewContext(output, {exports, require: name => imports[name], console, ...globals});
 return exports;
}
const memory = new Map();
const storage = {getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
const store = load(source('src/services/storeService.ts'), {'../data/mockData':{}}, {localStorage:storage});
const student = {id:'kept',user:{id:'u',firstName:'Same',lastName:'Name'},enrolledClasses:['cls-1'],monthlyFee:333};
store.saveStoredStudents([student]);
assert.equal(store.loadStoredStudents()[0].monthlyFee,333,'Legacy class IDs must not reset student records');
store.saveStoredStudents([]);
assert.equal(store.loadStoredStudents().length,0,'Deleting all students must remain empty');
const invoice={id:'custom',studentId:'std-onl-ara',studentName:'ARA MARJORIE',totalAmount:87,subtotalAmount:87,receiptNumber:'kept-receipt',items:[]};
store.saveStoredInvoices([invoice]);
assert.equal(store.loadStoredInvoices()[0].totalAmount,87,'Reload must preserve edited amounts');
assert.equal(store.loadStoredInvoices()[0].receiptNumber,'kept-receipt');
store.saveStoredInvoices([]);
assert.equal(store.loadStoredInvoices().length,0,'Deleted invoices must not reappear');
store.saveStoredClasses([{id:'cls-1',tutorId:'chosen-tutor'}]);
assert.equal(store.loadStoredClasses()[0].tutorId,'chosen-tutor','Reload must preserve assigned tutor');
let passwordUpdates=0;
const auth=load(source('src/services/authService.ts'), {'./supabaseClient':{
 isSupabaseConfigured:()=>true,
 supabase:{auth:{updateUser:async()=>{passwordUpdates++;return {error:null}},verifyOtp:async()=>({error:new Error('bad code')})}}
}});
assert.equal((await auth.completePasswordReset('victim@example.com','newpassword')).success,false);
assert.equal(passwordUpdates,0,'Password update must require verified recovery');
assert.equal((await auth.verifyResetCode('victim@example.com','000000')).success,false);
assert.equal((await auth.completePasswordReset('victim@example.com','newpassword')).success,false);
assert.equal(passwordUpdates,0);
const login=source('src/components/auth/LoginPage.tsx');
assert(!login.includes('setPassword(\'admin123\')'));
assert(!login.includes('Social Login Cards'));
const billing=source('src/components/billing/BillingModule.tsx');
assert(billing.includes('Boolean(studentId) && inv.studentId === studentId'));
const schema=source('supabase_schema.sql');
assert(!schema.includes('USING (true) WITH CHECK (true)'));
let handler;
let actorRole='STUDENT';
const serverDb={
 auth:{getUser:async token=>({data:{user:token==='valid'?{id:'actor'}:null},error:token==='valid'?null:new Error('invalid')})},
 from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:actorRole}})})})})
};
load(source('supabase/functions/manage-teachers/index.ts'),{'npm:@supabase/supabase-js@2':{createClient:()=>serverDb}}, {
 Deno:{env:{get:()=>''},serve:fn=>{handler=fn}},Response,Request
});
assert.equal((await handler(new Request('https://example.com',{method:'POST',body:'{}'}))).status,401,'Anonymous teacher administration must be rejected');
assert.equal((await handler(new Request('https://example.com',{method:'POST',headers:{Authorization:'Bearer valid'},body:JSON.stringify({action:'create',email:'teacher@example.com',password:'strongpassword'})}))).status,403,'Students must not create teacher accounts');
actorRole='SUPER_ADMIN';
assert.equal((await handler(new Request('https://example.com',{method:'POST',headers:{Authorization:'Bearer valid'},body:JSON.stringify({action:'create',email:'teacher@example.com',password:'short'})}))).status,400,'Admin must supply a sufficiently long preset password');
console.log('Passed: saved students/classes/invoices survive reload, empty lists stay empty, recovery is verified, social shortcuts removed, billing uses actual student, public write policies removed.');
console.log('Passed: teacher endpoint rejects anonymous requests, student access, and weak preset passwords.');
const management=load(source('src/services/management.ts'),{});
assert.equal(management.monthKey('November 2026'),'2026-11');
assert.equal(management.monthKey('2026-11'),'2026-11');
assert.equal(management.monthKey('AUGUST 2026 TUITION FEE'),'2026-08');
assert.equal(management.invoiceStatus({status:'PENDING',dueDate:'2026-11-01'},'2026-11-09'),'OVERDUE');
assert.equal(management.invoiceStatus({status:'PAID',dueDate:'2026-11-01'},'2026-11-09'),'PAID');
const lesson={id:'c1',tutorId:'teacher1',classroom:'A',dayOfWeek:1,startTime:'09:00',endTime:'10:00',enrolledStudentIds:['s1']};
const overlapping={...lesson,id:'c2',classroom:'B'};
assert.deepEqual(Array.from(management.classConflicts(lesson,overlapping)),['Teacher','Student']);
assert.equal(management.classConflicts(lesson,{...overlapping,startTime:'10:00',endTime:'11:00'}).length,0);
assert.equal(management.classConflicts({...lesson,specificDate:'2026-11-09'},{...overlapping,specificDate:'2026-11-16'}).length,0);
assert.equal(management.classConflicts({...lesson,specificDate:'2026-11-09'},overlapping).length,2);
assert.equal(management.classConflicts({...lesson,specificDate:'2026-11-10'},overlapping).length,0);
assert.equal(management.conflictsIn([lesson,overlapping]).length,1);
const modernBilling=source('src/components/management/Billing.tsx');
assert(modernBilling.includes("useState(localDate().slice(0,7))"));
assert(modernBilling.includes('await callback(record);setDraft(null)'));
assert(modernBilling.includes('invoiceNumber:\'AUTO\''));
assert(!modernBilling.includes('invoices.length + 1'));
console.log('Passed: mixed billing-month formats, overdue derivation, teacher/student conflicts, adjacent lessons, one-off dates, pair counts and save acknowledgement.');
