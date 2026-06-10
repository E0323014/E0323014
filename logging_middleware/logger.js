import axios from "axios";
import { getAccessToken } from "./api.js";

const LOG_API =
  "http://4.224.186.213/evaluation-service/logs";


const VALID_STACKS = [
  "backend",
  "frontend"
];

const VALID_LEVELS = [
  "debug",
  "info",
  "warn",
  "error",
  "fatal"
];

const VALID_PACKAGES = [

  "cache",
  "controller",
  "cron_job",
  "db",
  "domain",
  "handler",
  "repository",
  "route",
  "service",


  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",


  "auth",
  "config",
  "middleware",
  "utils"

];


function validateInputs(
  stack,
  level,
  packageName
) {

  if (
    !VALID_STACKS.includes(stack)
  ) {

    throw new Error(
      `Invalid stack: ${stack}`
    );

  }

  if (
    !VALID_LEVELS.includes(level)
  ) {

    throw new Error(
      `Invalid level: ${level}`
    );

  }

  if (
    !VALID_PACKAGES.includes(
      packageName
    )
  ) {

    throw new Error(
      `Invalid package: ${packageName}`
    );

  }

}


export async function Log(
  stack,
  level,
  packageName,
  message
) {

  try {

    validateInputs(
      stack,
      level,
      packageName
    );

    const token =
      await getAccessToken();

    const response =
      await axios.post(

        LOG_API,

        {
          stack,
          level,
          package: packageName,
          message
        },

        {
          headers: {

            Authorization:
              `Bearer ${token}`,

            "Content-Type":
              "application/json"

          }
        }

      );

    console.log(
      "Log Success:",
      response.data
    );

    return response.data;

  }
  catch (error) {

    console.error(
      "Log Error:",
      error.response?.data ||
      error.message
    );

    return null;

  }

}