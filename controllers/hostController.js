const Home = require("../models/home");
const fs = require("fs");

exports.getAddHome = (req, res, next) => {
  res.render("host/edit-home", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addHome",
    editing: false,
    isLoggedIn: req.isLoggedIn,
    user: req.session.user,
  });
};

exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === 'true';

  Home.findById(homeId).then(home => {
    if (!home) {
      console.log("Home not found for editing.");
      return res.redirect("/host/host-home-list");
    }

    console.log(homeId, editing, home);
    res.render("host/edit-home", {
      home: home,
      pageTitle: "Edit your Home",
      currentPage: "host-homes",
      editing: editing,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  });
};

exports.getHostHomes = (req, res, next) => {
  Home.find().then(registeredHomes =>
    res.render("host/host-home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Host Homes List",
      currentPage: "host-homes",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    })
  );
};

exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, descriptions, id } = req.body;

  if(!req.file){
    return res.status(422).send("Nom image provided");
  }
   
  //*now photo is uploaded as file
  const photo = req.file.path;

  const home = new Home({
    houseName,
    price, 
    location, 
    rating, 
    photo, 
    descriptions, 
    id});
  home.save().then(() => {
    console.log("Home added done");
  });

  res.redirect("/host/host-home-list");
};

exports.postEditHome = (req, res, next) => {
  const { id, houseName, price, location, rating, descriptions} = req.body;

  const home = new Home(houseName, price, location, rating, descriptions);
  home._id = id;

  if(req.file){
    //*before editing remove old house image
    fs.unlink(home.photo, (err) => {
      if(err){
        console.log("Error while deleting",err);
      }
    });
    home.photo = req.file.path;
   }
  home.save();
  res.redirect("/host/host-home-list");
};

exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;
  console.log('Came to delete ', homeId);
  Home.findByIdAndDelete(homeId).then(() => {
    res.redirect("/host/host-home-list");
  }).catch(error => {
    console.log('Error while deleting', error);
  })
};