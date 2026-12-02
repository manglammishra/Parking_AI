/**
 * Tool Definitions — JSON schemas that tell Gemini what tools are available.
 * 
 * HOW THIS WORKS:
 * ───────────────
 * 1. These schemas are sent to Gemini alongside the user's message.
 * 2. Gemini reads the name, description, and parameters of each tool.
 * 3. Based on the user's intent, Gemini decides WHICH tool to call and
 *    fills in the parameter values from the conversation context.
 * 4. Gemini returns a "function call" object — NOT actual code execution.
 * 5. Our backend receives that object, maps it to a real JS function,
 *    executes it, and sends the result back to Gemini.
 * 
 * The AI never runs code. It only REQUESTS actions.
 * Our backend VALIDATES and EXECUTES them.
 */

const toolDeclarations = [
  {
    name: 'getAvailableSlots',
    description: 'Get a list of available (unoccupied, unreserved) parking slots. Can optionally filter by vehicle type. Use this when the user asks about availability or wants to know what slots are open.',
    parameters: {
      type: 'OBJECT',
      properties: {
        vehicleType: {
          type: 'STRING',
          description: 'Filter by vehicle type: "car", "bike", or "ev". Leave empty to get all available slots.',
          enum: ['car', 'bike', 'ev'],
        },
      },
    },
  },
  {
    name: 'getParkingStatus',
    description: 'Get overall parking statistics including total slots, available count, occupied count, and reserved count broken down by vehicle type. Use this when the user asks about general parking status or how many spaces are available.',
    parameters: {
      type: 'OBJECT',
      properties: {},
    },
  },
  {
    name: 'findBestSlot',
    description: 'Find the single best available parking slot based on vehicle type and optional preference. Returns the nearest compatible slot by default. Use this when the user wants a recommendation or the "best" or "nearest" spot.',
    parameters: {
      type: 'OBJECT',
      properties: {
        vehicleType: {
          type: 'STRING',
          description: 'The type of vehicle: "car", "bike", or "ev".',
          enum: ['car', 'bike', 'ev'],
        },
        preference: {
          type: 'STRING',
          description: 'Preference for slot selection: "nearest" (closest to entrance) or "ev_charging" (slot with EV charging). Defaults to "nearest".',
          enum: ['nearest', 'ev_charging'],
        },
      },
      required: ['vehicleType'],
    },
  },
  {
    name: 'reserveSlot',
    description: 'Reserve a specific parking slot for a user. This performs an atomic database operation to prevent double-booking. Use this when the user confirms they want to book/reserve a specific slot.',
    parameters: {
      type: 'OBJECT',
      properties: {
        slotId: {
          type: 'STRING',
          description: 'The ID of the slot to reserve (e.g., "A1", "B3", "C2").',
        },
        userId: {
          type: 'STRING',
          description: 'The ID of the user making the reservation.',
        },
      },
      required: ['slotId', 'userId'],
    },
  },
  {
    name: 'releaseSlot',
    description: 'Release/cancel an active parking reservation, making the slot available again. Use this when the user wants to cancel or release their reservation.',
    parameters: {
      type: 'OBJECT',
      properties: {
        reservationId: {
          type: 'STRING',
          description: 'The reservation ID to release (e.g., "RES-a1b2c3d4").',
        },
      },
      required: ['reservationId'],
    },
  },
  {
    name: 'checkSlotStatus',
    description: 'Check the current status of a specific parking slot including whether it is available, occupied, or reserved, and by whom. Use this when the user asks about a specific slot.',
    parameters: {
      type: 'OBJECT',
      properties: {
        slotId: {
          type: 'STRING',
          description: 'The slot ID to check (e.g., "A1", "B3").',
        },
      },
      required: ['slotId'],
    },
  },
  {
    name: 'getActiveReservations',
    description: 'Get all active reservations, optionally filtered by user ID. Use this when the user asks about their current reservations or all active bookings.',
    parameters: {
      type: 'OBJECT',
      properties: {
        userId: {
          type: 'STRING',
          description: 'Optional user ID to filter reservations for a specific user.',
        },
      },
    },
  },
  {
    name: 'reallocateSlot',
    description: 'Reallocate an existing reservation to the best available alternative compatible slot. Use this when a user asks for an alternative slot or when their current slot becomes unavailable.',
    parameters: {
      type: 'OBJECT',
      properties: {
        reservationId: {
          type: 'STRING',
          description: 'The reservation ID to reallocate (e.g., "RES-a1b2c3d4").',
        },
      },
      required: ['reservationId'],
    },
  },
];

module.exports = { toolDeclarations };
