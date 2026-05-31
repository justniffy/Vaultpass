const mongoose = require("mongoose");


const connect_db = async () => {
    try{
        await mongoose.connect(process.env.MONGODB_URL)
        console.log('Connected to db');
        
}catch(e) {
    console.error("Error connecting to MongoDB:" , e)
    process.exit(1); // exit the process with an error code
}
}

module.exports = connect_db;