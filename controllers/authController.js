const {check, validationResult} = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const user = require("../models/user");

exports.getLogin= (req, res, next) => {
  res.render("auth/login", {
    pageTitle:"Login",
    currentPage: "Login",
    isLoggedIn: false,
    errors: [],
     oldInput: {
      email: ""
    },
    user: {}
  });
};

exports.getSignUp = (req, res, next) => {
  res.render("auth/signup",{
    pageTitle: "SignUp",
    currentPage: "SignUp",
    isLoggedIn: false ,
    errors: [],
    oldInput: {firstName: "", lastName: "", email: "", password: "", userType: ""},
    user: {}
  });
};

exports.postSignUp = [
  //firstname validation
  check('firstName')
  .notEmpty()
  .withMessage('First Name is required')
  .trim()
  .isLength({min: 2})
  .withMessage('First name must be at least 2 characters long')
  .matches(/^[a-zA-Z]+$/)
  .withMessage('First Name can only contain alphabest'),

  //lastname validation
  check('lastName')
  .matches(/^[a-zA-Z]*$/)
  .withMessage('Last Name can only contain alphabets'),

  //Email validation
  check('email')
  .isEmail()
  .withMessage('Please enter a valid email')
  .trim()
  .normalizeEmail(),

  //Password validation
  check('password')
  .isLength({min: 8})
  .withMessage('Password must be 8 characters long')
  .matches(/[a-z]/)
  .withMessage('Password must contain at least one LowerCase letter')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one UpperCase letter')
  .matches(/[!@#$%^&*<?":<>{}]/)
  .withMessage('Password must contain at least one special character')
  .trim(),

  //confirm password validation
  check('confirm_password')
  .trim()
  .custom((value, {req}) => {
    if(value !== req.body.password){
      throw new Error('Passwords do not match');
    }
    return true;
  }),

  //user Type validation
  check('userType')
  .notEmpty()
  .withMessage('User type is required')
  .isIn(['guest', 'host'])
  .withMessage('Invalid user type'),

  //terms accepted validation
  check('termsAccepted')
  .notEmpty()
  // .withMessage('Please accept terms and conditions Name is required')
  .custom((value) => {
    if(value !== 'on'){
      throw new Error("You must accept the terms and conditions");
    }
    return true;
  }),

  (req, res, next) => { 
    const {firstName, lastName, email, password, userType} = req.body;
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map(err => err.msg),
        oldInput: {firstName, lastName, email, password, userType},
        user: {}
      });
    }

    bcrypt.hash(password, 12)
    .then(hashedPassword => {
      const user = new User({firstName, lastName, email, password: hashedPassword, userType});
      return user.save();
    }) 
    .then(() => {
      res.redirect("/login");
    }).catch(err => {
      return res.status(422).render("auth/signup",{ 
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map(err => err.msg),
        oldInput: {firstName, lastName, email, password, userType},
        user: {}
      });
    });
}];

exports.postLogin = async (req,res, next) => {
  const {email, password} = req.body;
  const user = await User.findOne({email});
  if(!user){
    return res.status(422).render("auth/login",{
      pageTitle: "Login",
      currentPage: "Login",
      isLoggedIn: false,
      errors : ["User does not exist"],
      oldInput: {email},
      user: {}
    });
  }

  //& code to match the signed up password with password using during login.
  //^bcrypt.compare() - to compare password

  const isMatch = await bcrypt.compare(password, user.password);
  if(!isMatch){
    return res.status(422).render("auth/login",{
      pageTitle: "Login",
      currentPage: "Login",
      isLoggedIn: false,
      errors : ["Invalid Password"],
      oldInput: {email},
      user: {}
    })
  }

  req.session.isLoggedIn = true;
  req.session.user = user.toObject();

  //2nd approach with cookie-> res.cookie("isLoggedIn",true);
  //1st approach-> req.isLoggedIn = true;
  console.log("After login:", req.session);
  res.redirect("/"); 
};

exports.postLogout = (req,res,next) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
  // res.cookie("isLoggedIn",false);
  // res.redirect("/login");
};

