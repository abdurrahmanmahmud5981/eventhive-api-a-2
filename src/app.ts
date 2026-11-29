import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";


const app: Application = express();

app.use(helmet());

const corseOptions = {
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
 
};

app.use(cors(corseOptions));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// API routes will be registered here.
// Root API route
app.get("/",(_req: express.Request,res: express.Response)=>{
      res.json({ success: true, message: 'EventHive API is running' });
})


export default app;