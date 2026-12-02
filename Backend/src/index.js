import express from "express";
import cors from "cors";

import userRouter from "./routers/userRouters.js";
import hospitalRouter from "./routers/hospitalRouter.js";
import patientRouter from "./routers/patientRouter.js";
import diet_planRouter from "./routers/diet_planRouter.js";
import kitchenRouter from "./routers/kitchenRouter.js";
import mealRouter from "./routers/mealRouter.js";
import orderRouter from "./routers/orderRouter.js";
import mealScheduleRouter from "./routers/mealScheduleRouter.js";

const app = express();
app.use(express.json());
app.use(cors());

app.use("/api/users", userRouter);
app.use("/api/hospitals", hospitalRouter);
app.use("/api/patients", patientRouter);
app.use("/api/diet-plans", diet_planRouter);
app.use("/api/kitchens", kitchenRouter);
app.use("/api/meals", mealRouter);
app.use("/api/orders", orderRouter);
app.use("/api/meal-schedules", mealScheduleRouter);

export default app;