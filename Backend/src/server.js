import app from "./index.js";
import { sqlConnectionPool } from "./config/DBConfig.js";

const port = 7500;

sqlConnectionPool.getConnection()
    .then((connection) => {
        console.log("MySQL Database Connected Successfully!");

        connection.release();
    })
    .catch((error) => {
        console.log("Database Connection Failed:", error.message);
    });

app.listen(port, () => {
    console.log(`CareMeal Server Is Running on Port ${port}`);

});

