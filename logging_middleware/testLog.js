import { Log } from "./logger.js";

const result =

await Log(

    "backend",
    "info",
    "route",
    "Testing logging middleware"

);

console.log(result);