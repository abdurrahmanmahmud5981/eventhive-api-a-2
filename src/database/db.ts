import {Pool} from "pg";
import {env} from "../config/env";

export const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
})

pool.on("connect",()=>{
    console.log("Database connected successfully")
});

pool.on("error",(err)=>{
    console.error("Unexpected PostgreSQL pool error:", err);
})

