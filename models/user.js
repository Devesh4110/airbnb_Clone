const mongoose = require('mongoose');

//& mongoose.Schema -> creates schema/database

const userSchema = mongoose.Schema({
  firstName: {
    type: String, 
    required: [true, 'First Name is required']
  },

  lastName: String,
  
  email: {
    type: String, 
    required: [true, 'Email is required']
  },

  password: {
    type: String, 
    required:[true, 'Password is necessary']
  },

  userType: {
    type: String,
    enum: ['guest', 'host'],
    default: 'guest'
  },

  favourites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Home',
  }]
});

module.exports = mongoose.model('user',userSchema);


