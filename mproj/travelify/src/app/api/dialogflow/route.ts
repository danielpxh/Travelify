import { NextRequest, NextResponse } from "next/server";
import { SessionsClient } from "@google-cloud/dialogflow";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";

const projectId = "newagent-qcjh";
const sessionId = uuidv4();

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { message } = body;

  if (!message) {
    return NextResponse.json(
      { message: "Message is required" },
      { status: 400 }
    );
  }

  try {
    console.log("Current working directory:", process.cwd());
    console.log(
      "Credentials file path:",
      path.join(process.cwd(), "dialogflow-credentials.json")
    );

    // Check if the file exists
    if (
      fs.existsSync(path.join(process.cwd(), "dialogflow-credentials.json"))
    ) {
      console.log("Credentials file exists");
    } else {
      console.log("Credentials file does not exist");
    }

    const sessionClient = new SessionsClient({
      keyFilename: path.join(process.cwd(), "dialogflow-credentials.json"),
    });

    const sessionPath = sessionClient.projectAgentSessionPath(
      projectId,
      sessionId
    );

    const request = {
      session: sessionPath,
      queryInput: {
        text: {
          text: message,
          languageCode: "en-US",
        },
      },
    };

    console.log("Sending request to Dialogflow");
    const responses = await sessionClient.detectIntent(request);
    console.log("Received response from Dialogflow");

    const result = responses[0].queryResult;

    if (result && result.fulfillmentText) {
      return NextResponse.json({ response: result.fulfillmentText });
    } else {
      return NextResponse.json({
        response: "I'm sorry, I didn't understand that.",
      });
    }
  } catch (error: any) {
    console.error("Detailed error:", error);
    return NextResponse.json(
      { message: "Internal server error", error: error.message },
      { status: 500 }
    );
  }
}
