import mongoose from 'mongoose';
const companyReviewSchema=new mongoose.Schema({
 company:{type:String,required:true,trim:true,index:true}, reviewerId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 ratings:{stepFreeAccess:{type:Number,min:1,max:5,required:true},accessibleWashrooms:{type:Number,min:1,max:5,required:true},elevatorsSignage:{type:Number,min:1,max:5,required:true},digitalAccessibility:{type:Number,min:1,max:5,required:true},hrAccommodation:{type:Number,min:1,max:5,required:true}},
 comment:{type:String,maxlength:1000,default:''}
},{timestamps:true});
companyReviewSchema.index({company:1,reviewerId:1},{unique:true});
export default mongoose.model('CompanyReview',companyReviewSchema);