//import packages/dependencies
const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const app = express();

const mongoose = require('mongoose');
const methodOverride = require('method-override');
const morgan = require('morgan');
const MongoStore = require("connect-mongo").default;
const session = require('express-session');
const authController = require('./controllers/auth.js');

//set the port from the environment variable or if we want it to default to 3000
const port = process.env.PORT ? process.env.PORT : 3000;

//connect to mongo
mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on('connected', () => {
    console.log(`Connected to MongoDB ${mongoose.connection.name}`)
})

//check for middleware
app.use(express.urlencoded({extended: false}))
app.use(methodOverride('_method'));
app.use(morgan('dev'));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
    }),
  })
);


//tell express all to use the authController to handle requests that match the '/auth' URL pattern.
app.use('/auth', authController);

//routes
app.get('/', (req, res) => {
    res.render('index.ejs', {
        user: req.session.user,
    });
});

app.get("/vip-lounge", (req, res) => {
  if (req.session.user) {
    res.send(`Welcome to the party ${req.session.user.username}.`);
  } else {
    res.send("Sorry, no guests allowed.");
  }
});


//listen
app.listen(port, () => {
    console.log(`The express app is ready on port ${port}`)
});