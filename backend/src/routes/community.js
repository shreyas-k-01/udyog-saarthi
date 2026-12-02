import {Router} from 'express';
import {protect,allow} from '../middleware/auth.js';
import User from '../models/User.js';
import CompanyReview from '../models/CompanyReview.js';
import HrQuestion from '../models/HrQuestion.js';
import {memory} from '../store.js';
const router=Router();
const criteria=[['stepFreeAccess','Step-free entrance / ramps'],['accessibleWashrooms','Accessible washrooms'],['elevatorsSignage','Elevators and signage'],['digitalAccessibility','Screen-reader / digital accessibility'],['hrAccommodation','HR communication and accommodation']];
router.get('/scorecards',async(req,res)=>{try{const rows=globalThis.mongoReady?await CompanyReview.find().lean():memory.companyReviews;const grouped=new Map();for(const r of rows){const key=r.company.toLowerCase();if(!grouped.has(key))grouped.set(key,{company:r.company,reviews:[]});grouped.get(key).reviews.push(r);}const scorecards=[...grouped.values()].map(g=>({id:g.company.toLowerCase().replace(/[^a-z0-9]+/g,'-'),company:g.company,reviewCount:g.reviews.length,averageScore:Number((g.reviews.reduce((s,r)=>s+criteria.reduce((a,[k])=>a+Number(r.ratings[k]||0),0)/criteria.length,0)/g.reviews.length).toFixed(1)),criteria:criteria.map(([key,name])=>({name,average:Number((g.reviews.reduce((s,r)=>s+Number(r.ratings[key]||0),0)/g.reviews.length).toFixed(1))}))}));res.json({scorecards});}catch{res.status(500).json({message:'Could not load scorecards'});}});
router.post('/questions',protect,async(req,res)=>{const company=String(req.body.company||'').trim().slice(0,120),question=String(req.body.question||'').trim().slice(0,1200);if(!company||!question)return res.status(400).json({message:'Company and question are required'});try{const data={company,question,askedBy:req.user._id||req.user.id,status:'open'};const item=globalThis.mongoReady?await HrQuestion.create(data):{id:crypto.randomUUID(),...data,createdAt:new Date()};if(!globalThis.mongoReady)memory.hrQuestions.push(item);res.status(201).json({message:'Question submitted',id:String(item.id||item._id)});}catch{res.status(500).json({message:'Could not submit question'});}});
router.get('/questions',protect,allow('employer','admin'),async(req,res)=>{
 try {
  const companyScope=req.user.role==='admin'?String(req.query.company||''):String(req.user.company||'').trim();
  if(req.user.role==='employer'&&!companyScope)return res.status(403).json({message:'Add your organisation name to your employer profile before viewing its questions'});
  const safeCompany=companyScope.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&');
  const rows=globalThis.mongoReady
   ? await HrQuestion.find(companyScope?{company:new RegExp('^'+safeCompany+'$','i')}:{}).sort({createdAt:-1}).lean()
   : memory.hrQuestions.filter(q=>!companyScope||q.company.toLowerCase()===companyScope.toLowerCase());
  res.json({questions:rows.map(q=>({id:String(q.id||q._id),company:q.company,question:q.question,status:q.status,createdAt:q.createdAt}))});
 } catch { res.status(500).json({message:'Could not load questions'}); }
});
router.get('/verification-requests',protect,allow('admin'),async(req,res)=>{
 try {
  const rows=globalThis.mongoReady
   ? await User.find({udidStatus:'pending'}).select('name email disabilityType disabilityPercentage disabilityState udidReference udidStatus createdAt').sort({updatedAt:-1}).lean()
   : memory.users.filter(u=>u.udidStatus==='pending').map(({passwordHash,...u})=>u);
  res.json({requests:rows.map(u=>({id:String(u.id||u._id),name:u.name,email:u.email,disabilityType:u.disabilityType||'',disabilityPercentage:u.disabilityPercentage??null,disabilityState:u.disabilityState||'',udidReference:u.udidReference||'',udidStatus:u.udidStatus}))});
 } catch { res.status(500).json({message:'Could not load verification requests'}); }
});
router.post('/verification-request',protect,allow('candidate'),async(req,res)=>{const reference=String(req.body.udidReference||'').trim();if(!reference)return res.status(400).json({message:'Enter your UDID reference first'});try{if(globalThis.mongoReady){req.user.udidReference=reference;req.user.udidStatus='pending';await req.user.save();}else{req.user.udidReference=reference;req.user.udidStatus='pending';}res.json({message:'Verification request recorded as pending. An administrator must verify documents outside this demo.',udidStatus:'pending'});}catch{res.status(500).json({message:'Could not submit verification request'});}});
router.patch('/verification/:userId',protect,allow('admin'),async(req,res)=>{const status=req.body.status;if(!['verified','rejected'].includes(status))return res.status(400).json({message:'Status must be verified or rejected'});try{const user=globalThis.mongoReady?await User.findByIdAndUpdate(req.params.userId,{udidStatus:status},{new:true}).select('name udidStatus'):memory.users.find(u=>u.id===req.params.userId);if(!user)return res.status(404).json({message:'User not found'});if(!globalThis.mongoReady)user.udidStatus=status;res.json({user:{id:String(user.id||user._id),name:user.name,udidStatus:user.udidStatus}});}catch{res.status(500).json({message:'Could not update verification'});}});
router.post('/reviews',protect,allow('candidate'),async(req,res)=>{if(req.user.udidStatus!=='verified')return res.status(403).json({message:'Only administrator-verified UDID users can submit workplace reviews'});const company=String(req.body.company||'').trim().slice(0,120),ratings=req.body.ratings||{};if(!company||criteria.some(([k])=>!Number.isInteger(Number(ratings[k]))||Number(ratings[k])<1||Number(ratings[k])>5))return res.status(400).json({message:'Company and all five ratings (1–5) are required'});try{const data={company,reviewerId:req.user._id||req.user.id,ratings,comment:String(req.body.comment||'').slice(0,1000)};if(globalThis.mongoReady)await CompanyReview.findOneAndUpdate({company,reviewerId:req.user._id},data,{upsert:true,new:true,runValidators:true});else{const old=memory.companyReviews.find(r=>r.company.toLowerCase()===company.toLowerCase()&&r.reviewerId===req.user.id);if(old)Object.assign(old,data);else memory.companyReviews.push({id:crypto.randomUUID(),...data});}res.status(201).json({message:'Your verified workplace review has been submitted'});}catch{res.status(500).json({message:'Could not save review'});}});
export default router;