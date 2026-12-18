import {useEffect,useState} from 'react'
import {apiRequest} from './lib/api.js'
const names={setup:'Employment and Policies',identity:'Legal Identity',verify:'Verify Identity',w4:'Federal W-4',it4:'Ohio IT 4',i9:'I-9 Section 1',review:'I-9 Section 2',tax:'Apply Withholding',payment:'Payment Preference',ack:'Policy Acknowledgments',report:'Ohio New Hire PDF',filed:'Record Ohio Submission',reveal:'Protected Records',depositReview:'Review Deposit Request',paper:'Archive Signed PDF'}
const doc=(n)=>[[n+'Title','Document title'],[n+'Issuer','Issuing authority'],[n+'Number','Document number or N/A'],[n+'Expires','Expiration YYYY-MM-DD or N/A']]
const fields={
 setup:[['classification','Employment',['seasonal','temporary','part_time','full_time']],['hourlyNonexempt','Hourly, nonexempt','yes'],['shortHire','Hired for fewer than three business days','check'],['everify','E-Verify employer','check'],['offerAccepted','Offer accepted','yes'],['handbook','Handbook version issued'],['safety','Safety training provided'],['leave','PTO and sick leave policy issued'],['equipment','Equipment issued or None'],['bwc','Ohio BWC coverage reference','optional']],
 identity:[['firstName','Legal first name'],['middle','Middle name','optional'],['lastName','Last name'],['suffix','Suffix','optional'],['birth','Birth date','date'],['street','Street address'],['apt','Apartment','optional'],['city','City'],['state','State',['OH']],['zip','ZIP'],['pending','SSN pending assignment','check'],['ssn','SSN','secret'],['confirm','Repeat SSN','secret'],['emergencyName','Emergency contact','optional'],['relationship','Relationship','optional'],['emergencyPhone','Emergency phone','optional'],['confirmed','I verified this information','yes']],
 w4:[['status','Step 1 filing status',['single','married_joint','head_of_household']],['twoJobs','Step 2(c) two jobs','check'],['child','3(a) qualifying child credits','money'],['other','3(b) other dependent credits','money'],['credits','Step 3 total including other credits','money'],['income','4(a) other income','money'],['deductions','4(b) deductions','money'],['extra','4(c) extra per paycheck','money'],['exempt','I meet both exemption conditions on page 2','check']],
 it4:[['district','School district of residence'],['code','Four-digit district number'],['self','Line 1 personal exemption','number'],['spouse','Line 2 spouse exemption','number'],['dependents','Line 3 dependents','number'],['extra','Line 5 additional withholding','money']],
 i9:[['offerAccepted','I accepted the offer','yes'],['unassisted','I completed Section 1 without assistance','yes'],['otherNames','Other last names used','optional'],['includeSSN','Include SSN on I-9 (required if assigned for E-Verify)','check'],['status','Attestation',['citizen','national','resident','authorized']],['idType','Identification if required',['','alien','admission','passport']],['number','Number for status 3 or 4','secret'],['country','Passport country','optional'],['until','Work authorization until, if applicable','optionalDate']],
 review:[['examiner','Last name, first name'],['title','Job title'],['address','Employer street, city, state and ZIP'],['notes','Additional information','optional'],['reverify','Reverification due if applicable','optionalDate'],['examined','I physically examined the original documents chosen by the employee','yes']],
 tax:[['effectiveOn','Effective date','date'],['federal','Federal certificate',['signed','missing']],['ohio','Ohio certificate',['signed','missing']],['code','Verified district number'],['basis','School tax basis',['none','traditional','earned_income']],['rate','District rate in basis points (100 = 1%)','number'],['verifiedSchoolDistrict','I verified the residence district and rate','yes'],['toledoWorkplaceConfirmed','All wages are Toledo taxable','yes'],['reviewed','I reviewed each certificate or confirmed it is missing. Missing uses federal single with no adjustments or Ohio zero exemptions.','yes']],
 report:[['ein','Employer EIN','password'],['address','Employer withholding order address'],['city','City'],['state','State',['OH']],['zip','Five-digit ZIP'],['email','Employer email','optional'],['confirmed','I verified these details','yes']],
 filed:[['date','Actual submission date','date'],['receipt','Confirmation reference'],['submitted','I submitted this report to Ohio','yes']],
 payment:[['bank','Bank'],['type','Account type',['checking','savings']],['routing','Routing number','password'],['account','Account number','password'],['confirm','Repeat account number','password'],['owner','I am authorized on this account','yes']],
 paper:[['signedOn','Signature date','date'],['reviewed','I checked the signed document and transcription','yes']],
 verify:[['accepted','I reviewed the current identity and assigned SSN in Protected Records','yes']],
 depositReview:[['accepted','I checked the current authorization. Transfers remain disabled.','yes']]
}
const links={w4:'https://www.irs.gov/pub/irs-prior/fw4--2026.pdf',it4:'https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/forms/employer_withholding/generic/wth-it4-combined-fi.pdf',i9:'https://www.uscis.gov/i-9',review:'https://www.uscis.gov/i-9'}
function Pdf({pdf}){
 const [url,set]=useState('')
 useEffect(()=>{const u=URL.createObjectURL(new Blob([Uint8Array.from(atob(pdf),c=>c.charCodeAt(0))],{type:'application/pdf'}));set(u);return()=>URL.revokeObjectURL(u)},[pdf])
 return <><a href={url} download="Confidential.pdf">Download confidential PDF</a><iframe title="Official form" src={url} style={{width:'100%',height:'60vh'}}/></>
}
export default function Onboarding({unit,employee}){
 const url=employee?'/api/admin/business-units/'+unit+'/employees/'+employee+'/onboarding':'/api/employee/onboarding/'+unit
 const [s,set]=useState(),[k,choose]=useState(''),[mode,M]=useState(''),[msg,status]=useState(''),[busy,B]=useState(false),[view,V]=useState(),[preview,P]=useState()
 const load=()=>apiRequest(url,{cache:'no-store'}).then(r=>set(r.data))
 function open(key){choose(key);M('');V(null);P(null);status('')}
 useEffect(()=>{load().catch(e=>status(e.message))},[url])
 useEffect(()=>{if(!k&&!view)return;const t=setTimeout(()=>open(''),600000);return()=>clearTimeout(t)},[view,k,preview])
 if(!s)return <p>{msg||'Loading onboarding…'}</p>
 const keys=employee?['setup','identity','reveal','verify','review','tax','report','filed','paper','depositReview']:['identity','w4','it4','i9','payment','ack','reveal']
 const variant={review:['A','B and C'],payment:['check','deposit'],paper:['paperW4','paperIT4','paperI9','other']}[k]
 const extra=k==='review'?(mode==='A'?doc('a'):[...doc('b'),...doc('c')]):k==='paper'?(mode==='paperW4'?fields.w4:mode==='paperIT4'?fields.it4:mode==='paperI9'?[['bothSections','Both sections complete','yes'],['originalsExamined','Original documents examined','yes'],['reverify','Reverification if applicable','optionalDate']]:[['title','Document title']]):[]
 const schema=[...(k==='ack'?Object.entries(s.policies).map(([key,v])=>[key,key+' — '+(v||'Awaiting employer'),'yes']):k==='payment'&&mode!=='deposit'?[]:fields[k]||[]),...extra]
 const form=!!links[k],sign=preview||k==='payment'||k==='ack'
 async function submit(event){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f),v=n=>d.get(n)||''
  B(true);status('')
  try{
   let payload={},cmd={action:k,password:v('password'),otp:v('otp'),cycle:s.cycle}
   if(!preview){
    for(const [key,,type] of schema)payload[key]=type==='money'?Math.round(Number(v(key))*100):type==='number'?Number(v(key)):['check','yes'].includes(type)?d.has(key):v(key)
    if(k==='identity')cmd.id=s.identityId
    if(k==='payment')payload.method=mode
    if(k==='ack')payload.policyVersion=s.policyVersion
    if(k==='verify'||k==='depositReview'){cmd.id=k==='verify'?s.identityId:s.history.find(x=>x.current&&x.kind==='payment')?.id;cmd.accepted=true}
    if(k==='reveal')cmd.id=v('id')
    if(k==='tax')Object.assign(payload,{w4Id:s.w4Id,it4Id:s.it4Id})
    if(k==='review'){
     const get=n=>({title:v(n+'Title'),issuer:v(n+'Issuer'),number:v(n+'Number'),expires:v(n+'Expires')})
     payload=Object.fromEntries(fields.review.map(([n])=>[n,payload[n]]))
     Object.assign(payload,{sectionId:s.sectionId,...(mode==='A'?{listA:[get('a')]}:{listA:[],listB:get('b'),listC:get('c')})})
    }
    if(k==='paper'){
     const file=d.get('file');if(file.size>4194304)throw Error('Maximum 4 MB')
     const pdf=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file)})
     const {signedOn,reviewed,...fields}=payload;payload={signedOn,reviewed,fields,pdf};cmd.kind=mode
    }
    cmd.payload=payload
    if(form)Object.assign(cmd,{kind:k,action:'preview'})
   }else cmd={cycle:s.cycle,kind:k,action:'sign',token:preview.token,payload:preview.payload}
   if(sign)Object.assign(cmd,{accepted:d.has('consent'),signature:v('signature')})
   for(const n of ['password','otp'])if(f.elements[n])f.elements[n].value=''
   const r=(await apiRequest(url,{method:'POST',body:JSON.stringify(cmd)})).data
   if(cmd.action==='preview'){P({...r,payload});return}
   open('');V(r.value||r);status(k==='reveal'?'Confidential record':k==='report'?'Prepared only. Submit separately to Ohio.':'Saved successfully.')
   await load()
  }catch(e){status(e.message)}finally{B(false)}
 }
 const done=s.checklist.filter(x=>x.done).length
 return <section className="po"><style>{'.po{background:white;color:#162d46;border:1px solid #dbe1e7;border-radius:14px;padding:20px;margin:12px 0;overflow-wrap:anywhere}.po h2,.po h3{margin:10px 0}.po p{margin:12px 0}.po .gridx{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));gap:12px;margin:14px 0}.po button{background:#18344f;color:white;border:0;border-radius:7px;padding:10px 13px;margin:3px;cursor:pointer}.po button:disabled{opacity:.55}.po input:not([type=checkbox]),.po select{display:block;width:100%;min-width:0;color:#14263d;background:white;padding:9px;border:1px solid #adbacc;border-radius:6px}.po input[type=checkbox]{width:auto;margin-right:8px}.po a{color:#126099;text-decoration:underline}.po pre{white-space:pre-wrap;overflow-wrap:anywhere}.po label{font-size:14px;display:block;margin:7px 0}.po summary{cursor:pointer;padding:10px 0}.po progress{width:100%;accent-color:#217560}'}</style>
 <h2>Onboarding · {s.name}</h2><p>{s.employer} · {s.hire||'Hire date needed'} · {s.rate?'$'+(s.rate/100).toFixed(2)+'/hr':'Rate needed'} · SSN {s.last4?'•••-••-'+s.last4:s.pending?'pending':'needed'}</p>
 <details open={!k&&!view}><summary>{done} of {s.checklist.length} complete</summary><progress value={done} max={s.checklist.length}/><div className="gridx">{s.checklist.map(x=><span key={x.label} style={{color:x.done?'#126b50':x.late?'#ac291f':'#644817'}}>{x.done?'✓ ':'○ '}{x.label} {!x.done&&x.due&&(x.late?'overdue ':'due ')+x.due}</span>)}</div></details>
 {!k&&!view&&keys.map(key=><button key={key} onClick={()=>open(key)}>{names[key]}</button>)}
 {(k||view)&&<button disabled={busy} onClick={()=>open('')}>Close and Clear</button>}
 {k&&<form autoComplete="off" key={k+!!preview} onSubmit={submit}><h3>{names[k]}</h3>
 {form&&<p><a href={links[k]} target="_blank" rel="noreferrer">Official form and instructions</a> · {s.editions[k]}. Review all pages. Use a signed paper form for assisted completion, waivers or additional documents.</p>}
 {k==='i9'&&<p>Choose your own acceptable documents. Status options in order are U.S. citizen, noncitizen national, lawful permanent resident and alien authorized to work. <a target="_blank" rel="noreferrer" href="https://www.uscis.gov/sites/default/files/document/forms/i-9instr.pdf">I-9 instructions</a></p>}
 {k==='payment'&&<p>Deposit requests are held for review. No transfers are enabled. Select check to revoke.</p>}
 {k==='tax'&&<p>Current sources — {s.federal||'No W-4'} / {s.ohio||'No IT 4'}. Review the signed records before applying.</p>}
 {k==='report'&&<a href="https://oh-newhire.com/" target="_blank" rel="noreferrer">Ohio New Hire Reporting Center</a>}
 {preview?<Pdf pdf={preview.pdf}/>:<>
 {variant&&<label>Choose option<select required value={mode} onChange={e=>M(e.target.value)}><option value="">Select…</option>{variant.map(x=><option key={x}>{x}</option>)}</select></label>}
 {k==='paper'&&<input type="file" name="file" required accept="application/pdf"/>}
 {k==='reveal'&&<select required name="id"><option value="">Select a record…</option>{s.history.map(x=><option value={x.id} key={x.id}>{names[x.kind]||x.kind} · {new Date(x.at).toLocaleString()} {x.current?'':'· prior employment'}</option>)}</select>}
 <div className="gridx" key={mode}>{schema.map(([n,l,t])=><label key={n}>{['yes','check'].includes(t)?<input name={n} type="checkbox" required={t==='yes'} defaultChecked={k==='setup'&&s.setup?.[n]}/>:null}{l}{t==='money'?' ($)':''}{Array.isArray(t)?<select name={n} required={!t.includes('')} defaultValue={k==='setup'?s.setup?.[n]:''}><option value="">Select…</option>{t.filter(Boolean).map(x=><option value={x} key={x}>{x.replaceAll('_',' ')}</option>)}</select>:!['check','yes'].includes(t)&&<input name={n} required={!['optional','optionalDate','secret','money'].includes(t)} defaultValue={k==='setup'?s.setup?.[n]:undefined} type={{optionalDate:'date',secret:'password',money:'number',optional:'text'}[t]||t||'text'} min={['money','number'].includes(t)?0:undefined} step={t==='money'?'.01':undefined}/>}</label>)}</div>
 <div className="gridx"><label>Current password<input type="password" name="password" required autoComplete="current-password"/></label><label>Fresh authenticator code {employee?'':'if enrolled'}<input name="otp" required={!!employee} inputMode="numeric" autoComplete="one-time-code"/></label></div></>}
 {sign&&<><label><input type="checkbox" required name="consent"/>I reviewed the information and agree to sign electronically.</label><p>{preview?.attestation||s.certs[k]}</p><label>Type {preview?.signatureName||'your full legal name including middle name and suffix'} to sign<input required name="signature"/></label></>}
 <button disabled={busy}>{busy?'Working…':sign?'Sign and Save':form?'Preview Official Form':k==='reveal'?'Open Record':k==='report'?'Prepare PDF':'Save'}</button></form>}
 <p role="status">{msg}</p>{view&&<>{view.pdf&&<Pdf pdf={view.pdf}/>}<pre>{JSON.stringify({...view,pdf:undefined},null,2)}</pre></>}
 {employee&&<details><summary>Review dates and access history</summary><p>Prior separation {s.previous||'none'} · I-9 retention review {s.retention.i9||'after separation'} · Tax retention review {s.retention.taxReview||'after separation'}. Confirm final tax due and payment dates before disposal. No automatic deletion.</p>{s.audit.map((r,i)=><p key={i}>{new Date(r.at).toLocaleString()} · {r.actor} · {r.action}</p>)}</details>}
 </section>
}
