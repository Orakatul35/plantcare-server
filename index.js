const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5500;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI and client setup
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@phlearner.tk4afnk.mongodb.net/?retryWrites=true&w=majority&appName=PHLearner`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db('plantsDB');
    const plantsCollection = db.collection('plants');

    // GET All plants or filter by user email
    app.get('/plants', async (req, res) => {
      const email = req.query.email;
      let query = {};
      if (email) {
        query.userEmail = email;
      }
      try {
        const result = await plantsCollection.find(query).toArray();
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to fetch plants' });
      }
    });

    // GET single plant by ID
    app.get('/plants/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const result = await plantsCollection.findOne({ _id: new ObjectId(id) });
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Invalid ID or fetch error' });
      }
    });

    // POST a new plant
    app.post('/plants', async (req, res) => {
      try {
        const newPlant = req.body;
        const result = await plantsCollection.insertOne(newPlant);
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to add plant' });
      }
    });

    // PUT (Update) a plant
    app.put('/plants/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const updatedPlant = req.body;
        const result = await plantsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedPlant }
        );
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to update plant' });
      }
    });

    // DELETE a plant
    app.delete('/plants/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const result = await plantsCollection.deleteOne({ _id: new ObjectId(id) });
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to delete plant' });
      }
    });

    // Ping MongoDB connection
    await client.db("admin").command({ ping: 1 });
    console.log("MongoDB Connected!");
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
  }
}

run().catch(console.dir);

// Root Route
app.get('/', (req, res) => {
  res.send('Plant Server is Ready!');
});

// Start Server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});