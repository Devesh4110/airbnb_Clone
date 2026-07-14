const mongoose = require('mongoose');

//& mongoose.Schema -> creates schema/database

const homeSchema = mongoose.Schema({
  houseName: {type: String, required:true},
  price: {type: String, required:true},
  location: {type: String, required:true},
  rating: {type: String, required:true},
  //if required not neccesary
  photo: String,
  houseName: String
});

//^ pre() - where findOneAndDelete is used so when house is deleted the async function will call and house is deleted from favourites also

homeSchema.pre('findOneAndDelete', async function(next){
  const homeId = this.getQuery()._id;
  await favourite.deleteMany({houseId: homeId});
  next();
});

//? mongoose.model -> it will create the home class with all the required function that we can import and use directly like.-> Home.save(), Home.findall() etc..

module.exports = mongoose.model('Home',homeSchema);

/** 
    ..Functions..
    save()
    find() -> replace find() by .findOne() as mongoose provide find() to extract data from DB.
    findById(homeId)
    deleteById(homeId) 

 */

