const express = require("express");
const morgan = require("morgan");
require("dotenv").config();
const app = express();

const connect_db = require("./src/config/db");
const user_route = require("./src/routes/user_routes");



// middlewares
app.use(express.json());
app.use(morgan("dev"));
 

const port = process.env.PORT;

//routes
app.use("/api/user", user_route);


app.listen(port, () => {
    connect_db();
    console.log(`Server is running on port ${port}`);
   // console.log('server is runnin on port' + port);
    
    
});