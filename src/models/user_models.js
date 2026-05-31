const mongoose = require ("mongoose");


const user_schema = new mongoose.Schema(
    {
        full_name:{
            type:String,
            required :true,
        },
        email : {
            type:String,
            required:true,
            unique:true,
        },
        password:{
            type:String,
            required:true,
        },
        role :{
            type : String,
            enum:["user","moderator","admin"],
            default:"user",
        },
        login_attempts: {
            type: Number,
            default: 0,
        },
 
       failed_attempt: {
        type: Date,
        default: null,
        },

       lock_until: {
         type: Date,
         default: null,
        },
    },


   {timestamps:true, versionKey: false},
);

const User = mongoose.model("User", user_schema);

module.exports=User;