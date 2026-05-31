const User = require("../models/user_models");
const bcrypt = require("bcryptjs");
//const jwt = require("jsonwebtoken");
const { generate_token,log_activity } = require("../utils/is_authen");


const public_message = (req, res) => {
  res.json({ message: "This route is public" });
};

const registeration = async(req,res) => {
    const{full_name, email, password, role} = req.body;
    try{
        if(!full_name || !email || !password ||!role){
            return res
            .status(400)
            .json({message: 'All fields are required'});
        };
        const user = await User.findOne({email});
        if (user){
            return res
            .status(400)
            .json({message: "User already exists"})
        };
        const hash_password = await bcrypt.hash(password, 10)
        const new_user = await User.create({
            full_name,
            email,
            password : hash_password,
            role,

    });
    // do not return password in the response
       const user_response = {
            id: new_user._id,
            full_name: new_user.full_name,
            email: new_user.email,
            role : new_user.role
        };
    return res
      .status(201)
      .json({ message: "User created successfully", user: user_response });
  } catch (e) {
    console.log(e);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const sign_in = async (req,res) => {
    const { email, password } = req.body;
    try{   
        if (!email || !password) {
        return res
        .status(400)
        .json({ message: "Email and password are required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    
    if (user.lock_until && user.lock_until > Date.now()) {
    return res.status(403).json({ message: "Account locked. Try later" });
  }

    const is_match = await bcrypt.compare(password, user.password);
    if (!is_match) {
      const now = new Date();

    if (
      !user.failed_attempt ||
      now - user.failed_attempt > 10 * 60 * 1000
    ) {
      user.login_attempts= 1;
      user.failed_attempt = now;
    } else {
      user.login_attempts += 1;
    }

    if (user.login_attempts >= 5) {
      user.lock_until = new Date(Date.now() + 15 * 60 * 1000);
    }
    await user.save();

    await log_activity("FAILED_LOGIN", user._id, req);

    return res.status(401).json({ message: "Invalid credentials" });
    }

    user.login_attempts = 0;
    user.failed_attempt = null;
    user.lock_until = null;
    await user.save();

  
  
    const token = generate_token(user._id);
     await log_activity("LOGIN_SUCCESS", user._id, req);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
    },
  });
 
 

    // const user_response = {
    //   id: user._id,
    //   full_name : user.full_name,
    //   email: user.email,
    //   token: token,
    //   role: user.role,
    // };


  //  return res.status(200).json( {message: "User signed in successfully" ,user_response});
        
    } catch(e){
         console.log(e);
         return res.status(500).json({ message: "Internal server error" });
    }
};
 const get_profile = (req, res) => {
  res.json(req.user);
};

 
const get_reports = (req, res) => {
  res.json({ message: "Reports data" });
};

const delete_users = async (req, res) => {
  const { id} = req.params;
  
    // only admin can delete user  
      if (req.user._id.toString() === id) {
          return res.status(400).json({
          message: "Admin cannot delete themselves",
    });
  }

  await User.findByIdAndDelete(id);

  await log_activity("ACCOUNT_DELETED", req.user._id, req);


    res.json({ message: "User deleted successfully" });

};


const promote_user = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (user.role === "admin") {
    return res.status(400).json({
      message: "Cannot promote admin",
    });
  }

  user.role = "moderator";
  await user.save();

  await log_activity("PROMOTION", user._id, req);

  res.json({ message: "User promoted to moderator" });
};
   

module.exports = {
    registeration,
    sign_in,
    delete_users,
    get_profile,
    get_reports,
    promote_user,
    public_message
}