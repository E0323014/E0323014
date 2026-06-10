import express from "express";
import axios from "axios";
import {getAccessToken} from "../logging_middleware/api.js";
import {Log} from "../logging_middleware/logger.js";

const app = express();
const PORT = 3000;
const BASE_URL = "http://4.224.186.213/evaluation-service";

app.use(express.json());

async function fetchDepots(token) {
    await Log(
        "backend",
        "debug",
        "service",
        "Fetching depots"
    );
    const response = await axios.get(
        `${BASE_URL}/depots`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    return response.data.depots;
}
async function fetchVehicles(token) {
    await Log(
        "backend",
        "debug",
        "service",
        "Fetching vehicles"
    );
    const response = await axios.get(
        `${BASE_URL}/vehicles`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    return response.data.vehicles;
}
function solveKnapsack(vehicles,capacity) {
    const n = vehicles.length;
    const dp = Array(n + 1).fill().map(() => Array(capacity + 1).fill(0));
    for (let i = 1; i <= n; i++) {
        const duration = vehicles[i - 1].Duration;
        const impact = vehicles[i - 1].Impact;
        for (let w = 0; w <= capacity; w++) {
            if (duration <= w) {
                dp[i][w] = Math.max(impact + dp[i - 1][w - duration],dp[i - 1][w]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    let selectedTasks = [];
    let w = capacity;
    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selectedTasks.push(vehicles[i - 1]);
            w -= vehicles[i - 1].Duration;
        }
    }
    return {
        maxImpact: dp[n][capacity], selectedTasks
    };
}

app.get("/schedule", async (req, res) => {
        try {
            await Log(
                "backend",
                "info",
                "route",
                "Schedule API invoked"
            );
            const token = await getAccessToken();
            const depots = await fetchDepots( token);
            const vehicles =await fetchVehicles(token);
            let result = [];
            for (const depot of depots) {
                await Log(
                    "backend",
                    "debug",
                    "service",
                    `Running optimization for depot ${depot.ID}`
                );
                const schedule =solveKnapsack(vehicles,depot.MechanicHours);
                result.push({depotId: depot.ID,mechanicHours: depot.MechanicHours,totalImpact: schedule.maxImpact,
                    selectedTasks:schedule.selectedTasks
                });
            }
            await Log(
                "backend",
                "info",
                "service",
                "Optimization completed"
            );
            return res.json({
                success: true,
                schedules: result
            });
        } catch (error) {
            await Log(
                "backend",
                "error",
                "handler",
                error.message
            );
            return res.status(500)
                .json({
                    success: false,
                    error: error.message
                });
        }
    });
app.listen(PORT,() => {
        console.log(
            `Vehicle Scheduler Running on Port ${PORT}`
        );
    }
);