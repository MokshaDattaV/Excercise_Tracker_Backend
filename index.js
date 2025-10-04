// const express = require('express')
// const app = express()
// const cors = require('cors')
// require('dotenv').config()

// app.use(cors())
// app.use(express.static('public'))
// app.get('/', (req, res) => {
//   res.sendFile(__dirname + '/views/index.html')
// });





// const listener = app.listen(process.env.PORT || 3000, () => {
//   console.log('Your app is listening on port ' + listener.address().port)
// })
// const mongoose=require('mongoose')
// mongoose.connect(process.env.MONGO_URL,{ useNewUrlParser: true, useUnifiedTopology: true })
//  .then(() => console.log("MongoDB connected"))
//   .catch(err => console.log(err));

// const userShcema=new mongoose.Schema({
//   username:{
//     type:String,
//     required:true

//   }
// });

// const excerciseSchema=new mongoose.Schema({
//   userId:{
//     type:mongoose.Schema.Types.ObjectId,ref:'User', required:true
//   },
//   description: { type: String, required: true },
//   duration: { type: Number, required: true },
//   date: { type: Date, required: true }
// });

// const User=mongoose.model('User',userShcema);

// const Excercise=mongoose.model('Excercise',excerciseSchema);

// app.post("/api/post",async(req,res)=>{
//   const {username}=req.body;
//   if(!username){
//     return res.json({error:"Username is required"})
//   }
//   try{
//     const newUser=new User({username});
//     await newUser.save();
//     res.json({username:newUser.username
//       ,_id:newUser._id})

//   }
//   catch(err){
//     res.status(500).json({error:"Server error"})
//   }

// })

// app.get('/api/users',async(req,res)=>{
//   try{
//     const users=await User.find({},
//       "username_id");
//       res.json(users);
//   }
//   catch(err){
//     res.status(500).json({error:"Server.error"})
//   }
// })

// app.post('/api/users/:_id/excercises',async(req,res)=>{
//   const {description,duration,time}=req.body;
//   const{_id}=req.params;
//   if(!description||!duration){
//     return res.status(400).json({error
//       :"Description and duration required"})
//   }
//   try{
//     const user=await User.findById(_id);
//     if(!user)
//       return res.status(400).json({error:"User not found"})
//     const exDate=date?new Date(date):new Date()
//     const newEx=new Excercise({
//       userId:user._id,
//       description,
//       duration:Number(duration),
//       date:exDate
//     });
//     await newEx.save();

//     res.json({
//       _id:user._id,
//       username:user.username,
//       description:newEx.description,
//       duration:new Excercise.duration,
//       date:newEx.date.toDateString()
//     })
//   }
//   catch(err){
//     res.status(500).json({error:"Server errror"})
//   }

// })
// app.get('/api/users/:_id/logs', async (req, res) => {
//   const { _id } = req.params;
//   const { from, to, limit } = req.query;

//   try {
//     const user = await User.findById(_id);
//     if (!user) return res.status(404).json({ error: "User not found" });

//     let filter = { userId: user._id };
//     if (from || to) filter.date = {};
//     if (from) filter.date.$gte = new Date(from);
//     if (to) filter.date.$lte = new Date(to);

//     let query = Exercise.find(filter).select('description duration date');
//     if (limit) query = query.limit(Number(limit));

//     const exercises = await query.exec();

//     const log = exercises.map(e => ({
//       description: e.description,
//       duration: e.duration,
//       date: e.date.toDateString()
//     }));

//     res.json({
//       _id: user._id,
//       username: user.username,
//       count: exercises.length,
//       log
//     });

//   } catch (err) {
//     res.status(500).json({ error: "Server error" });
//   }
// });


require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use('/public', express.static(`${process.cwd()}/public`));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
});

const exerciseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  date: { type: Date, required: true },
});

const User = mongoose.model('User', userSchema);
const Exercise = mongoose.model('Exercise', exerciseSchema);

// Routes

// 1. Create new user
app.post('/api/users', async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: "Username is required" });

  try {
    const newUser = new User({ username });
    await newUser.save();
    res.json({ username: newUser.username, _id: newUser._id });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 2. Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, 'username _id');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 3. Add exercise
app.post('/api/users/:_id/exercises', async (req, res) => {
  const { description, duration, date } = req.body;
  const { _id } = req.params;

  if (!description || !duration) {
    return res.status(400).json({ error: "Description and duration are required" });
  }

  try {
    const user = await User.findById(_id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const exerciseDate = date ? new Date(date) : new Date();
    const newExercise = new Exercise({
      userId: user._id,
      description,
      duration: Number(duration),
      date: exerciseDate
    });
    await newExercise.save();

    res.json({
      username: user.username,
      description: newExercise.description,
      duration: newExercise.duration,
      date: newExercise.date.toDateString(),
      _id: user._id
    });

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 4. Get user logs
app.get('/api/users/:_id/logs', async (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;

  try {
    const user = await User.findById(_id);
    if (!user) return res.status(404).json({ error: "User not found" });

    let filter = { userId: user._id };
    if (from || to) filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);

    let query = Exercise.find(filter).select('description duration date');
    if (limit) query = query.limit(Number(limit));

    const exercises = await query.exec();

    const log = exercises.map(e => ({
      description: e.description,
      duration: e.duration,
      date: e.date.toDateString()
    }));

    res.json({
      username: user.username,
      count: log.length,
      _id: user._id,
      log
    });

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
