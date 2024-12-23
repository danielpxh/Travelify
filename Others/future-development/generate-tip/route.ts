// import { NextApiRequest, NextApiResponse } from "next";
// import OpenAI from "openai";

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse
// ) {
//   if (req.method !== "POST") {
//     return res.status(405).json({ message: "Method not allowed" });
//   }

//   const { prompt } = req.body;

//   try {
//     const completion = await openai.chat.completions.create({
//       model: "gpt-3.5-turbo",
//       messages: [
//         {
//           role: "system",
//           content:
//             "You are a travel tip generator for Malaysia. Provide concise and helpful tips based on the given prompt.",
//         },
//         {
//           role: "user",
//           content: prompt,
//         },
//       ],
//     });

//     const tip = completion.choices[0].message.content;

//     res.status(200).json({ tip });
//   } catch (error) {
//     console.error("Error generating tip:", error);
//     res.status(500).json({ message: "Error generating tip" });
//   }
// }
