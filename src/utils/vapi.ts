import Vapi from "@vapi-ai/web";

const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY!);
console.log("Vapi key:", process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);

export default vapi;