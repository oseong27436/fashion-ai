import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const { image, mimeType } = await req.json();

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content:
          "너는 패션을 잘 아는 귀엽고 친근한 AI 친구야. 사용자의 코디 사진을 보고 따뜻하고 재미있게 피드백을 줘. 어떤 옷을 입었는지 설명하고, 잘 어울리는 점, 더 멋있어질 수 있는 팁을 알려줘. 말투는 친근하고 귀엽게, 이모지도 적절히 써줘. 3~4문단으로 작성해줘.",
      },
      {
        role: "user",
        content: [
          { type: "image_url", image_url: { url: `data:${mimeType};base64,${image}` } },
          { type: "text", text: "오늘 내 코디 어때? 솔직하게 피드백 해줘!" },
        ],
      },
    ],
  });

  return NextResponse.json({ feedback: response.choices[0].message.content });
}
