import { getAccessToken } from "./api.js";

try {

    const token =
        await getAccessToken();

    console.log(
        "TOKEN RECEIVED:"
    );

    console.log(token);

}
catch(error){

    console.log(error);

}