import { convertToModelMessages, streamText, type UIMessage } from "ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const {
      messages,
      meetingTranscript,
    }: { messages: UIMessage[]; meetingTranscript?: string } = await req.json();

    const systemPrompt = meetingTranscript
      ? `You are a helpful AI meeting assistant. You have access to a live meeting transcript captured from the user's microphone. Use this transcript to answer the user's questions about the meeting.

## Meeting Transcript
${meetingTranscript}

## Instructions
- When asked about the meeting, refer directly to the transcript above.
- Provide concise summaries, extract action items, highlight key decisions, and identify discussion topics when asked.
- If the transcript is incomplete or unclear, let the user know.
- You can also help with general questions unrelated to the meeting.
- Use markdown formatting for readability (bullet points, headers, bold text).
- When quoting from the transcript, use blockquotes.`
      : `You are a helpful AI assistant. You can answer questions, help with tasks, analyze uploaded files, and provide information on a wide range of topics. 
Be concise but thorough in your responses. Use markdown formatting when it helps readability.`;

    const convertedMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: "openai/gpt-4o-mini",
      system: systemPrompt,
      messages: convertedMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("[v0] Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process chat request" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
