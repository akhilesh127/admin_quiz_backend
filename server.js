import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URL)
  .then(() => {
    console.log(" Connected to MongoDB");
  })
  .catch((e) => {
    console.error(" Error connecting to MongoDB", e);
  });


const questionSchema = new mongoose.Schema({
  question: String,   
  options: [String],
  answer: Number,      
});

const Question = mongoose.model("Question", questionSchema);

const scoreSchema = new mongoose.Schema({
    username: String,
    score: Number,
    total: Number,  
    date:{
        type: Date,
        default: Date.now
    }
});
    
const Score = mongoose.model("Score", scoreSchema);

app.get("/questions", async (req, res) => {
  try {
    const questions = await Question.find();
    res.json(questions);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch questions" });
  }
});


app.post("/questions", async (req, res) => {
  try {
    const { question, options, answer } = req.body;

    const newQ = new Question({ question, options, answer });
    await newQ.save();

    res.json({ message: " Question added" });
  } catch (e) {
    res.status(500).json({ error: "Failed to add question" });
  }
});
app.put("/questions/:id", async (req, res) => {
    const { id } = req.params;
    const { question, options, answer } = req.body;
    await Question.findByIdAndUpdate(id, { question, options, answer });
    res.json(" Question updated successfully" );
});
app.delete("/questions/:id", async (req, res) => {
    const { id } = req.params;
    await Question.findByIdAndDelete(id);
    res.json(" Question deleted successfully" );
});
app.post("/scores", async (req, res) => {
 const { username, score, total } = req.body;
    const newScore = new Score({ username, score, total });
    await newScore.save();
    res.json({ message: " Score added" });
});
app.get("/scores/:username", async  (req, res) => {
  const { username } = req.params;
  const scores = await  Score.find({username}).sort({ date: -1 });
  res.json(scores);
});



    


app.listen(4000, () => {
  console.log(" Server is running on port 4000");
});
