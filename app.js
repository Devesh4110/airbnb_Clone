// Core Module
const path = require('path');
const session = require('express-session');

// External Module
const express = require('express');
const { default: mongoose } = require('mongoose');
const MongoDBStore = require('connect-mongodb-session')(session);
const DB_Path = "mongodb+srv://deveshyadav:root%401234@ddcluster.zmdab56.mongodb.net/airbnb?appName=DDCluster";
const multer = require('multer');

//Local Module
const storeRouter = require("./routes/storeRouter")
const hostRouter = require("./routes/hostRouter")
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/errors");
const authRouter = require("./routes/authRouter");

// db.execute("SELECT * FROM homes")
// .then(([rows, fields]) => {
//   console.log(rows);
// }).catch((error) => {
//   console.log("error fetching homes", error);
// });

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');


const store = new MongoDBStore({
  uri: DB_Path,
  collection: 'sessions'
});

//! MULTER !! 
const randomString = (length) => {
  const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for(let i=0; i<length; i++){
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, randomString(10) + '-' + file.originalname);
  }
});

const filefilter = (req,res,cb) => {
  if(file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg'){
    cb(null, true);
  }else{
    cb(null, false);
  }
}

//*saving file in uploads 
const multerOptions = {
  // dest: "uploads/"
  storage, filefilter
}

app.use(express.urlencoded());
app.use(express.static(path.join(rootDir, 'public')));
app.use("/uploads", express.static(path.join(rootDir, 'uploads')));
app.use("/host/uploads", express.static(path.join(rootDir, 'uploads')));
app.use("/homes/uploads", express.static(path.join(rootDir, 'uploads')));

//!use of multer and file name that is used
app.use(multer(multerOptions).single('photo'));

//setting session
app.use(session({
  //secret key used to sign in sessionID cookie and encrpt session data
  secret: "My session secret",

  //forces session to be saved back to the session store, even if not modified
  resave: false,

  //Forces a session that is "uninitialized" to be saved to the store
  saveUninitialized: true,

  //the sessions are now stored in store and not in server
  store
}));

//checking cookie
app.use((req,res,next) => {
  console.log('cookie check middleware', req.get('cookie'));

  //getting isLogegdIn using session
  req.isLoggedIn = req.session.isLoggedIn

  //getting isLoggedIn using cookie
  // req.isLoggedIn = req.get('Cookie') ? req.get('Cookie').split('=')[1] === 'true':false;
  next();
});

//routers
app.use(authRouter);
app.use(storeRouter);

//isLoggedin=true then open any /host otherwise redirect to login page
app.use("/host",(req, res, next) => {
  if(req.isLoggedIn){
    next();
  }else{
    res.redirect("/login");
  }
});
app.use("/host", hostRouter);

app.use(errorsController.pageNotFound);

const PORT = 3004;

mongoose.connect(DB_Path).then(() => {
  console.log("connected to mongo");
  app.listen(PORT, () => {
  console.log(`Server running on address http://localhost:${PORT}`);
});
}).catch(err => {
  console.log("Error while connecting to mongoose", err);
});