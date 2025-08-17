

const postRouter = require("./routes/postRoutes");
const userRouter = require("./routes/userRoutes");
const cors = require("cors");

const port = process.env.PORT || 3000;
const express = require("express");
const app = express();

const { 
  MONGO_USER, 
  MONGO_PASSWORD, 
  MONGO_IP, 
  MONGO_PORT, 
  REDIS_URL, 
  SESSION_SECRET, 
  REDIS_PORT 

} = require("./config/config");


const mongoose = require('mongoose');
const mongoURL = `mongodb://${MONGO_USER}:${MONGO_PASSWORD}@${MONGO_IP}:${MONGO_PORT}/?authSource=admin`;

const session = require("express-session");
const { createClient } = require('redis');
const { RedisStore } = require('connect-redis');

const redisClient = createClient({
  url: `redis://${REDIS_URL}:${REDIS_PORT}`
});



const connectWithRetry = () => {
    mongoose
        .connect(mongoURL)
        .then(() => console.log("successfully connected to DB"))
        .catch((e) => {
            console.log(e)
            setTimeout(connectWithRetry, 5000)        
        });
}

connectWithRetry();


//app.enable("trust proxy");
app.use(cors({}));

redisClient.connect().catch(console.error);

  app.use(session({
    store: new RedisStore({ client: redisClient }),
    secret: SESSION_SECRET,
    cookie: { 
      secure: false, 
      resave: false,
      saveUninitialized: false,
      httpOnly: true, 
      maxAge: 60000, 
    }
  }));



app.use(express.json());

app.get("/api/v1", (req,res) => {
    res.send("<h2>HI There, it's OK !!!</h2>")
    console.log("yeah it run")

})

app.use("/api/v1/posts", postRouter);
app.use("/api/v1/users", userRouter);

app.listen(port, () => console.log(`listening on port ${port}`))