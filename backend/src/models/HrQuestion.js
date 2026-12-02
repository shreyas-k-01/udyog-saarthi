import mongoose from 'mongoose';
const hrQuestionSchema=new mongoose.Schema({company:{type:String,required:true,trim:true,index:true},question:{type:String,required:true,maxlength:1200},askedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},status:{type:String,enum:['open','answered','closed'],default:'open'}},{timestamps:true});
export default mongoose.model('HrQuestion',hrQuestionSchema);