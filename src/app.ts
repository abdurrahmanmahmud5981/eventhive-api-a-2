import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import { authRoutes } from "./modules/auth/routes/auth.routes";
import { eventRoutes } from "./modules/event/routes/event.routes";
import { bookingRoutes } from "./modules/booking/routes/booking.routes";
import { globalErrorHandler, notFoundHandler } from "./middleware/globalErrorHandler";


const app: Application = express();

app.use(helmet());

const corseOptions = {
  origin: "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
 
};

app.use(cors(corseOptions));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// API routes will be registered here.

// Root API route
app.get("/",(_req: express.Request,res: express.Response)=>{
      res.json({ success: true, message: 'EventHive API is running' });
})

// auth routes
app.use('/api/v1/auth', authRoutes);

// event routes
app.use('/api/v1/events', eventRoutes);

// booking routes
app.use('/api/v1/bookings', bookingRoutes);

// 404 for unknown routes + centralized error handler (must be registered last)
app.use(notFoundHandler);
app.use(globalErrorHandler);


export default app;