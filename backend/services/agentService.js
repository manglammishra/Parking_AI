/**
 * Agent Service — The AI Agent Loop
 * 
 * THIS IS THE CORE OF THE PROJECT.
 * 
 * HOW THE AGENT LOOP WORKS:
 * ─────────────────────────
 * 
 * 1. User sends a message like "Find me a car parking spot near the entrance"
 * 
 * 2. We build the conversation history (contents) and send it to Gemini
 *    along with our tool declarations.
 * 
 * 3. Gemini analyzes the message and decides:
 *    - If it needs data → returns a function call (e.g., findBestSlot)
 *    - If it has enough info → returns a text response
 * 
 * 4. If Gemini returns a function call:
 *    a. We extract the tool name and arguments
 *    b. We look up the tool in our toolMap
 *    c. We EXECUTE the real function (database query/update)
 *    d. We add the tool result to the conversation history
 *    e. We send everything back to Gemini → go to step 3
 * 
 * 5. This loop continues until Gemini returns text (no more tool calls)
 *    or we hit the max iterations (safety bound).
 * 
 * 6. We return the final text response + all agent logs to the frontend.
 * 
 * KEY INSIGHT: The AI doesn't execute code. It says "I want to call 
 * findBestSlot with vehicleType=car". OUR code executes the function 
 * and feeds the result back. The AI then interprets the result and 
 * decides what to do next.
 */

const { ai, FALLBACK_MODELS } = require('./geminiService');
const { toolDeclarations } = require('../tools/toolDefinitions');
const { toolMap } = require('../tools/parkingTools');
const parkingService = require('./parkingService');

// Safety limit: max tool call iterations to prevent infinite loops
const MAX_ITERATIONS = 8;

// System prompt that defines the agent's behavior
const SYSTEM_PROMPT = `You are ParkPilot AI, an intelligent parking management agent. You help users find, reserve, and manage parking spaces.

IMPORTANT RULES:
1. You are an AI AGENT, not a chatbot. You TAKE ACTIONS using your tools — don't just describe what you would do.
2. When a user asks to find or reserve parking, USE your tools to actually do it.
3. When finding parking, ALWAYS check availability first, then recommend the best slot.
4. If the user agrees to a recommendation, IMMEDIATELY reserve it — don't ask for confirmation twice.
5. For reservations, use the userId provided in the system context.
6. Always report what you DID, not what you COULD do. Include specific slot IDs, distances, and reservation IDs.
7. If a tool call fails, explain the error clearly and suggest alternatives.
8. For EV vehicles, prioritize slots with charging stations.
9. Keep responses concise and action-oriented.

SLOT LAYOUT:
- Row A (A1-A6): Cars, nearest to entrance (10-60m)
- Row B (B1-B6): Cars, mid distance (70-120m)  
- Row C (C1-C6): Bikes, compact area (15-50m)
- Row D (D1-D3): EV with charging (80-120m), D4-D6: Cars (130-150m)`;

/**
 * Process a user message through the AI agent loop.
 * 
 * @param {string} userMessage - The user's natural language instruction
 * @param {string} userId - Simulated user ID
 * @returns {Object} - { reply, logs }
 */
const processAgentMessage = async (userMessage, userId = 'user1') => {
  const logs = [];

  // Log: received instruction
  logs.push({
    action: 'received_instruction',
    toolName: null,
    decisionSummary: `Received user instruction: "${userMessage}"`,
    status: 'success',
  });

  // Build the conversation: system prompt + user message
  const contents = [
    {
      role: 'user',
      parts: [{ text: `[System context: userId="${userId}"]\n\n${userMessage}` }],
    },
  ];

  // ─── THE AGENT LOOP ─────────────────────────────────────
  let iteration = 0;
  let finalResponse = '';

  while (iteration < MAX_ITERATIONS) {
    iteration++;

    // Call Gemini with the conversation history + tool definitions
    // Uses model fallback + retry logic for transient 503 errors
    let response;
    let lastError;
    for (const modelName of FALLBACK_MODELS) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            tools: [{ functionDeclarations: toolDeclarations }],
          },
        });
        break; // Success
      } catch (error) {
        lastError = error;
        const isTransient = error.message && (error.message.includes('503') || error.message.includes('429'));
        if (isTransient) {
          console.log(`${modelName} unavailable (${error.message.slice(0, 60)}), trying next fallback...`);
          continue;
        }
        break;
      }
    }

    if (!response) {
      console.error('Gemini API Error:', lastError?.message);
      logs.push({
        action: 'error',
        toolName: null,
        decisionSummary: `Gemini API error: ${lastError?.message || 'Unknown error'}`,
        status: 'failed',
      });
      finalResponse = 'I encountered an error communicating with the AI service. Please try again.';
      break;
    }

    // Check if Gemini wants to call tools
    const functionCalls = response.functionCalls;

    if (functionCalls && functionCalls.length > 0) {
      // ─── TOOL EXECUTION PHASE ─────────────────────────
      // Gemini returned function calls instead of text.
      // We need to execute each one and feed results back.

      // Add the model's exact response content (preserves thoughtSignature for Gemini 3.x)
      if (response.candidates && response.candidates[0]?.content) {
        contents.push(response.candidates[0].content);
      } else {
        contents.push({
          role: 'model',
          parts: functionCalls.map(fc => ({
            functionCall: { name: fc.name, args: fc.args },
          })),
        });
      }

      // Execute each tool call
      const toolResponseParts = [];

      for (const call of functionCalls) {
        const { name: toolName, args: toolArgs } = call;

        logs.push({
          action: 'tool_call',
          toolName,
          decisionSummary: `Calling tool: ${toolName}(${JSON.stringify(toolArgs)})`,
          status: 'pending',
        });

        // Look up and execute the tool
        const toolFn = toolMap[toolName];

        if (!toolFn) {
          // AI requested a tool that doesn't exist — safety catch
          const errorResult = { error: `Unknown tool: ${toolName}` };
          toolResponseParts.push({
            functionResponse: { name: toolName, response: errorResult },
          });
          logs.push({
            action: 'tool_result',
            toolName,
            decisionSummary: `Unknown tool "${toolName}" requested`,
            status: 'failed',
          });
          continue;
        }

        try {
          // EXECUTE the actual backend function
          const result = await toolFn(toolArgs || {});

          toolResponseParts.push({
            functionResponse: { name: toolName, response: result },
          });

          logs.push({
            action: 'tool_result',
            toolName,
            slotId: toolArgs.slotId || result.slotId || (result.slot && result.slot.slotId) || null,
            decisionSummary: `Tool ${toolName} executed successfully`,
            status: 'success',
          });
        } catch (error) {
          // Tool execution failed (e.g., slot already taken)
          const errorResult = { error: error.message };
          toolResponseParts.push({
            functionResponse: { name: toolName, response: errorResult },
          });

          logs.push({
            action: 'tool_result',
            toolName,
            slotId: toolArgs.slotId || null,
            decisionSummary: `Tool ${toolName} failed: ${error.message}`,
            status: 'failed',
          });
        }
      }

      // Add all tool results back to the conversation
      contents.push({
        role: 'user',
        parts: toolResponseParts,
      });

      // Loop continues — Gemini will see the results and decide
      // whether to call more tools or generate a final response.

    } else {
      // ─── FINAL RESPONSE PHASE ─────────────────────────
      // Gemini returned text, meaning the agent is done.
      finalResponse = response.text || 'Action completed.';

      logs.push({
        action: 'response',
        toolName: null,
        decisionSummary: 'Generated final response to user',
        status: 'success',
      });

      break;
    }
  }

  // Safety: if we hit max iterations
  if (iteration >= MAX_ITERATIONS && !finalResponse) {
    finalResponse = 'I completed multiple operations. Please check the parking dashboard for the latest status.';
    logs.push({
      action: 'max_iterations',
      toolName: null,
      decisionSummary: `Reached maximum iterations (${MAX_ITERATIONS})`,
      status: 'success',
    });
  }

  // Save logs to database
  for (const log of logs) {
    try {
      await parkingService.logAgentAction({
        ...log,
        userId,
      });
    } catch (err) {
      console.error('Failed to save agent log:', err.message);
    }
  }

  return {
    reply: finalResponse,
    logs,
  };
};

module.exports = { processAgentMessage };
