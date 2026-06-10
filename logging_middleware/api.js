import axios from "axios";

const BASE_URL = "http://4.224.186.213/evaluation-service";

const AUTH_PAYLOAD = {
  email: "e0323014@sriher.edu.in",
  name: "Sharmila S",
  rollNo: "E0323014",
  accessCode: "DvwEDZ",
  clientID: "b2d9541c-4184-4439-8533-366641ed383b",
  clientSecret: "xjajzdSAQvumpVWj"
};

let cachedToken = null;
let tokenExpiry = null;

export async function getAccessToken() {

  try {

    if (
      cachedToken &&
      tokenExpiry &&
      Date.now() < tokenExpiry
    ) {

      return cachedToken;

    }

    const response = await axios.post(`${BASE_URL}/auth`,AUTH_PAYLOAD);

    const tokenData = response.data;

    cachedToken = tokenData.access_token || tokenData.accessToken || tokenData.token;

    const expiresIn = tokenData.expires_in || 3600;

    tokenExpiry = Date.now() + expiresIn * 1000 - 60000;

    return cachedToken;

  }
  catch (error) {

    console.error(
      "Authentication Failed:",
      error.response?.data ||
      error.message
    );

    throw error;

  }

}