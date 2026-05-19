#!/usr/bin/env node

require('dotenv').config();

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

class OrderfulMCPServer {
  constructor() {
    // Configuration from environment variables
    this.config = {
      baseUrl: process.env.MOSAIC_API_BASE_URL || 'https://api.orderful.com',
      apiKey: process.env.MOSAIC_API_KEY,
      organizationId: process.env.MOSAIC_ORGANIZATION_ID,
    };

    // Validate required configuration
    if (!this.config.apiKey) {
      console.error('Error: MOSAIC_API_KEY environment variable is required');
      process.exit(1);
    }

    // Create axios instance with default configuration
    const defaultHeaders = {
      'orderful-api-key': this.config.apiKey,
      'orderful-api-version': 'v4',
      'accept': 'application/json',
      'Content-Type': 'application/json',
    };
    if (this.config.organizationId) {
      defaultHeaders['X-Organization-Id'] = this.config.organizationId;
    }

    this.httpClient = axios.create({
      baseURL: this.config.baseUrl,
      headers: defaultHeaders,
      timeout: 30000, // 30 seconds
    });

    this.server = new Server(
      {
        name: 'mosaic-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupHandlers();
  }

  setupToolHandlers() {
    // Map tool names to their handler functions
    this.toolHandlers = {
      create_transaction: async (args) => {
        const result = await this.createTransaction(args);
        return JSON.stringify(result, null, 2);
      },
      accept_delivery: async (args) => {
        await this.acceptDelivery(args);
        return `Delivery ${args.deliveryId} for transaction ${args.transactionId} accepted successfully.`;
      },
      fail_delivery: async (args) => {
        await this.failDelivery(args);
        return `Delivery ${args.deliveryId} for transaction ${args.transactionId} marked as failed.`;
      },
      get_delivery: async (args) => {
        const result = await this.getDelivery(args);
        return JSON.stringify(result, null, 2);
      },
      list_inbox_transactions: async (args) => {
        const result = await this.listInboxTransactions(args);
        return JSON.stringify(result, null, 2);
      },
      list_transactions: async (args) => {
        const result = await this.listTransactions(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction: async (args) => {
        const result = await this.getTransaction(args);
        return JSON.stringify(result, null, 2);
      },
      get_composite_transaction: async (args) => {
        const result = await this.getCompositeTransaction(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction_errors: async (args) => {
        const result = await this.getTransactionErrors(args);
        return JSON.stringify(result, null, 2);
      },
      list_relationships_v3: async (args) => {
        const result = await this.listRelationshipsV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_organization_me_v3: async () => {
        const result = await this.getOrganizationMeV3();
        return JSON.stringify(result, null, 2);
      },
      list_transactions_v3: async (args) => {
        const result = await this.listTransactionsV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction_v3: async (args) => {
        const result = await this.getTransactionV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction_message_v3: async (args) => {
        const result = await this.getTransactionMessageV3(args);
        return JSON.stringify(result, null, 2);
      },
      create_transaction_v3: async (args) => {
        const result = await this.createTransactionV3(args);
        return JSON.stringify(result, null, 2);
      },
      create_transaction_raw_v3: async (args) => {
        const result = await this.createTransactionRawV3(args);
        return JSON.stringify(result, null, 2);
      },
      confirm_delivery_v3: async (args) => {
        const result = await this.confirmDeliveryV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction_acknowledgment_v3: async (args) => {
        const result = await this.getTransactionAcknowledgmentV3(args);
        return JSON.stringify(result, null, 2);
      },
      set_transaction_acknowledgment_v3: async (args) => {
        const result = await this.setTransactionAcknowledgmentV3(args);
        return JSON.stringify(result, null, 2);
      },
      convert_data: async (args) => {
        const result = await this.convertData(args);
        return JSON.stringify(result, null, 2);
      },
      generate_label: async (args) => {
        const result = await this.generateLabel(args);
        return JSON.stringify(result, null, 2);
      },
    };
  }

  setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          // Transaction Management Tools
          {
            name: 'create_transaction',
            description: 'Create a new EDI transaction in Orderful (TEST STREAM ONLY). Supports Purchase Orders (850), PO Acknowledgments (855), Ship Notices (856), and Invoices (810). The message must conform to the corresponding schema - use the zod:// resources to understand the required structure.',
            inputSchema: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  description: 'The EDI transaction type to create',
                  enum: ['850_PURCHASE_ORDER', '855_PURCHASE_ORDER_ACKNOWLEDGMENT', '856_SHIP_NOTICE_MANIFEST', '810_INVOICE']
                },
                stream: {
                  type: 'string',
                  description: 'Environment stream - must be "test" (live transactions are disabled for safety)',
                  enum: ['test'],
                  default: 'test'
                },
                message: {
                  type: 'object',
                  description: 'Transaction document as a JSON object. Must match the schema for the specified type (see zod://po, zod://poack, zod://asn, zod://invoice resources).'
                },
                senderId: {
                  type: 'string',
                  description: 'Sender organization identifier (ISA ID)'
                },
                receiverId: {
                  type: 'string',
                  description: 'Receiver organization identifier (ISA ID)'
                },
                orderfulApiVersion: {
                  type: 'string',
                  description: 'Optional API version header override'
                }
              },
              required: ['type', 'stream', 'message', 'senderId', 'receiverId'],
            },
          },
          {
            name: 'accept_delivery',
            description: 'Accept a transaction delivery, marking it as successfully received and processed. Use this to acknowledge receipt of inbound EDI documents.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: {
                  type: 'number',
                  description: 'The numeric transaction ID'
                },
                deliveryId: {
                  type: 'string',
                  description: 'The delivery ID to accept'
                },
                note: {
                  type: 'string',
                  description: 'Note explaining the acceptance (e.g., "Processed successfully")'
                },
                orderfulApiVersion: {
                  type: 'string',
                  description: 'Optional API version header override'
                }
              },
              required: ['transactionId', 'deliveryId', 'note'],
            },
          },
          {
            name: 'fail_delivery',
            description: 'Fail a transaction delivery, indicating it could not be processed. Use this when an inbound EDI document has errors or cannot be accepted.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: {
                  type: 'number',
                  description: 'The numeric transaction ID'
                },
                deliveryId: {
                  type: 'string',
                  description: 'The delivery ID to fail'
                },
                note: {
                  type: 'string',
                  description: 'Note explaining the failure reason'
                },
                orderfulApiVersion: {
                  type: 'string',
                  description: 'Optional API version header override'
                }
              },
              required: ['transactionId', 'deliveryId', 'note'],
            },
          },
          {
            name: 'get_delivery',
            description: 'Retrieve details and current status of a specific transaction delivery.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: {
                  type: 'number',
                  description: 'The numeric transaction ID'
                },
                deliveryId: {
                  type: 'string',
                  description: 'The delivery ID to retrieve'
                },
                orderfulApiVersion: {
                  type: 'string',
                  description: 'Optional API version header override'
                }
              },
              required: ['transactionId', 'deliveryId'],
            },
          },
          {
            name: 'list_inbox_transactions',
            description: 'List transactions from a specific inbox with pagination support. Returns transactions awaiting processing.',
            inputSchema: {
              type: 'object',
              properties: {
                inboxId: {
                  type: 'number',
                  description: 'The inbox ID to retrieve transactions from'
                },
                limit: {
                  type: 'number',
                  description: 'Number of transactions to return (max 100)',
                  default: 30,
                  maximum: 100
                },
                cursor: {
                  type: 'string',
                  description: 'Pagination cursor for fetching next page of results'
                },
                orderfulApiVersion: {
                  type: 'string',
                  description: 'Optional API version header override'
                }
              },
              required: ['inboxId'],
            },
          },
          // Composite Transactions (legacy unversioned /transactions endpoints)
          {
            name: 'list_transactions',
            description: 'List composite transactions for the acting organization with filters: createdAt date range, direction, business number, transaction type, sender/receiver ISA IDs, stream, and validation/delivery/acknowledgment statuses. Returns paginated results with metadata. Use this for the UI-style transaction list (composite view). AUTH CAVEAT: this endpoint requires a web-session (WEB_ANY) bearer token with an acting-org context; calls authenticated only via orderful-api-key will return 403. Prefer list_transactions_v3 when using API-key auth.',
            inputSchema: {
              type: 'object',
              properties: {
                prevCursor: { type: 'string', description: 'Pagination cursor for previous page (pre-encoded by server, pass through verbatim)' },
                nextCursor: { type: 'string', description: 'Pagination cursor for next page (pre-encoded by server, pass through verbatim)' },
                limit: { type: 'integer', description: 'Number of items to return' },
                direction: {
                  type: 'array',
                  description: 'Filter by direction(s).',
                  items: { type: 'string', enum: ['INBOUND', 'OUTBOUND'] }
                },
                businessNumber: {
                  type: 'array',
                  description: 'Filter by business number(s) (e.g. PO number).',
                  items: { type: 'string' }
                },
                transactionType: {
                  type: 'array',
                  description: 'Filter by transaction type(s), e.g. ["850_PURCHASE_ORDER", "810_INVOICE"].',
                  items: { type: 'string' }
                },
                validationStatus: {
                  type: 'array',
                  description: 'Filter by message validation status(es).',
                  items: { type: 'string' }
                },
                deliveryStatus: {
                  type: 'array',
                  description: 'Filter by delivery status(es).',
                  items: { type: 'string' }
                },
                acknowledgmentStatus: {
                  type: 'array',
                  description: 'Filter by acknowledgment status(es).',
                  items: { type: 'string' }
                },
                stream: {
                  type: 'array',
                  description: 'Filter by stream(s).',
                  items: { type: 'string', enum: ['TEST', 'PRODUCTION'] }
                },
                ownerIsaId: {
                  type: 'array',
                  description: 'Filter by owner (your organization) ISA ID(s).',
                  items: { type: 'string' }
                },
                partnerIsaId: {
                  type: 'array',
                  description: 'Filter by partner (counterparty) ISA ID(s).',
                  items: { type: 'string' }
                },
                createdAtStart: { type: 'string', description: 'ISO-8601 lower bound for createdAt (inclusive).' },
                createdAtEnd: { type: 'string', description: 'ISO-8601 upper bound for createdAt (exclusive).' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              }
            }
          },
          {
            name: 'get_transaction',
            description: 'Get a composite transaction by its numeric EDI transaction ID. Returns the full composite-transaction detail (messages, deliveries, acknowledgments). AUTH CAVEAT: requires WEB_ANY bearer-token auth with an acting-org context; orderful-api-key auth returns 403. Prefer get_transaction_v3 when using API-key auth.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'integer', description: 'The numeric EDI transaction ID.' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['transactionId']
            }
          },
          {
            name: 'get_composite_transaction',
            description: 'Get a composite transaction by its UUID compositeTransactionId. Returns the full composite-transaction detail (messages, deliveries, acknowledgments). AUTH CAVEAT: requires WEB_ANY bearer-token auth with an acting-org context; orderful-api-key auth returns 403.',
            inputSchema: {
              type: 'object',
              properties: {
                compositeTransactionId: { type: 'string', description: 'UUID of the composite transaction.' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['compositeTransactionId']
            }
          },
          {
            name: 'get_transaction_errors',
            description: 'Get the errors for a composite transaction (integration-payload errors or validation errors). The {transactionId} path parameter is the UUID compositeTransactionId, not the numeric EDI transaction ID. AUTH CAVEAT: requires WEB_ANY bearer-token auth with an acting-org context; orderful-api-key auth returns 403.',
            inputSchema: {
              type: 'object',
              properties: {
                compositeTransactionId: { type: 'string', description: 'UUID of the composite transaction whose errors to fetch.' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['compositeTransactionId']
            }
          },
          // V3 API Tools
          {
            name: 'list_relationships_v3',
            description: 'List trading partner relationships with pagination. Relationships define the connections between your organization and trading partners for EDI exchange.',
            inputSchema: {
              type: 'object',
              properties: {
                autoSend: {
                  type: 'string',
                  enum: ['ENABLED', 'DISABLED'],
                  description: 'Filter by auto-send configuration status'
                },
                limit: {
                  type: 'integer',
                  description: 'Number of items to return (max 100)',
                  maximum: 100
                },
                prevCursor: {
                  type: 'string',
                  description: 'Pagination cursor for previous page'
                },
                nextCursor: {
                  type: 'string',
                  description: 'Pagination cursor for next page'
                }
              }
            }
          },
          {
            name: 'get_organization_me_v3',
            description: 'Retrieve information about your organization, including ISA IDs and configuration.',
            inputSchema: {
              type: 'object',
              properties: {}
            }
          },
          // V3 Transactions — history, retrieval, and creation
          {
            name: 'list_transactions_v3',
            description: 'List/search transactions (historical) with rich filters: date range, stream, sender/receiver ISA IDs, transaction types, business numbers, validation/delivery/acknowledgment statuses, and reference identifiers. Use this to answer questions like "how many 850 POs did I receive last month from X?".',
            inputSchema: {
              type: 'object',
              properties: {
                prevCursor: { type: 'string', description: 'Pagination cursor for previous page' },
                nextCursor: { type: 'string', description: 'Pagination cursor for next page' },
                createdAt: {
                  type: 'string',
                  description: 'Date range in interval notation: "[startISO,endISO)". Either bound may be empty. Example: "[2026-04-15T00:00:00Z,2026-05-15T23:59:59Z)".'
                },
                stream: {
                  type: 'array',
                  description: 'Filter by stream(s). One or more of TEST, LIVE.',
                  items: { type: 'string', enum: ['TEST', 'LIVE'] }
                },
                businessNumber: {
                  type: 'array',
                  description: 'Up to 5 business numbers, each up to 255 chars.',
                  items: { type: 'string', maxLength: 255 },
                  maxItems: 5
                },
                transactionType: {
                  type: 'array',
                  description: 'Up to 5 transaction types, e.g. ["850_PURCHASE_ORDER", "810_INVOICE"].',
                  items: { type: 'string' },
                  maxItems: 5
                },
                validationStatus: {
                  type: 'array',
                  description: 'One or more message validation statuses.',
                  items: { type: 'string' }
                },
                deliveryStatus: {
                  type: 'array',
                  description: 'One or more delivery statuses.',
                  items: { type: 'string' }
                },
                acknowledgmentStatus: {
                  type: 'array',
                  description: 'One or more acknowledgment statuses.',
                  items: { type: 'string' }
                },
                senderIsaId: {
                  type: 'array',
                  description: 'Up to 5 sender ISA IDs to filter by.',
                  items: { type: 'string' },
                  maxItems: 5
                },
                receiverIsaId: {
                  type: 'array',
                  description: 'Up to 5 receiver ISA IDs to filter by.',
                  items: { type: 'string' },
                  maxItems: 5
                },
                referenceIdentifier: { type: 'string', description: 'Reference identifier value to filter by (mutually exclusive with the specific sender/receiver reference identifier filters below).' },
                senderInterchangeReferenceIdentifier: { type: 'string' },
                senderGroupReferenceIdentifier: { type: 'string' },
                senderTransactionReferenceIdentifier: { type: 'string' },
                receiverInterchangeReferenceIdentifier: { type: 'string' },
                receiverGroupReferenceIdentifier: { type: 'string' },
                receiverTransactionReferenceIdentifier: { type: 'string' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              }
            }
          },
          {
            name: 'get_transaction_v3',
            description: 'Retrieve a single transaction by ID. Optionally embed the message payload with expand="message".',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'number', description: 'The numeric transaction ID' },
                expand: { type: 'string', enum: ['message'], description: 'Optional. Set to "message" to embed the message payload.' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['transactionId']
            }
          },
          {
            name: 'get_transaction_message_v3',
            description: 'Retrieve the message payload (Orderful JSON) for a specific transaction.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'number', description: 'The numeric transaction ID' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['transactionId']
            }
          },
          {
            name: 'create_transaction_v3',
            description: 'Create a transaction via the V3 API (TEST STREAM ONLY). Accepts sender/receiver as objects with isaId, type as an object with name, and the message body. Use this for newer integrations; prefer create_transaction for the legacy flow.',
            inputSchema: {
              type: 'object',
              properties: {
                type: {
                  type: 'object',
                  description: 'Object describing the transaction type, e.g. { "name": "850_PURCHASE_ORDER" }.',
                  properties: { name: { type: 'string' } },
                  required: ['name']
                },
                stream: {
                  type: 'string',
                  description: 'Stream — must be "TEST" (live is blocked client-side for safety).',
                  enum: ['TEST'],
                  default: 'TEST'
                },
                message: {
                  type: 'object',
                  description: 'Transaction document conforming to the schema for the specified type. See zod:// resources.'
                },
                summary: {
                  type: 'object',
                  description: 'Optional summary payload (mutually exclusive with message).'
                },
                sender: {
                  type: 'object',
                  description: 'Sender identity, e.g. { "isaId": "MosaicDemo" }.',
                  properties: { isaId: { type: 'string' } },
                  required: ['isaId']
                },
                receiver: {
                  type: 'object',
                  description: 'Receiver identity, e.g. { "isaId": "AMAZON" }.',
                  properties: { isaId: { type: 'string' } },
                  required: ['isaId']
                },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['type', 'stream', 'sender', 'receiver']
            }
          },
          {
            name: 'create_transaction_raw_v3',
            description: 'Create a transaction from a raw EDI string (e.g. raw X12). TEST STREAM ONLY. Use when you have raw EDI rather than Orderful JSON.',
            inputSchema: {
              type: 'object',
              properties: {
                stream: {
                  type: 'string',
                  description: 'Stream — must be "TEST".',
                  enum: ['TEST'],
                  default: 'TEST'
                },
                rawMessage: {
                  type: 'string',
                  description: 'Raw EDI payload as a string (e.g. raw X12).'
                },
                sender: {
                  type: 'object',
                  description: 'Sender identity, e.g. { "isaId": "MosaicDemo" }.',
                  properties: { isaId: { type: 'string' } },
                  required: ['isaId']
                },
                receiver: {
                  type: 'object',
                  description: 'Receiver identity, e.g. { "isaId": "AMAZON" }.',
                  properties: { isaId: { type: 'string' } },
                  required: ['isaId']
                },
                body: {
                  type: 'object',
                  description: 'Override: if the V3 raw endpoint expects an additional shape, pass the full body here and it will be sent as-is.'
                },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['stream']
            }
          },
          {
            name: 'confirm_delivery_v3',
            description: 'Batch confirm delivery status for one or more transactions. Each item indicates whether a transaction was DELIVERED or FAILED at your endpoint, with an optional note added to the audit trail.',
            inputSchema: {
              type: 'object',
              properties: {
                items: {
                  type: 'array',
                  description: 'Array of {transactionId, deliveryStatus, note} entries.',
                  items: {
                    type: 'object',
                    properties: {
                      transactionId: { type: 'string', description: 'Transaction ID (string)' },
                      deliveryStatus: { type: 'string', enum: ['DELIVERED', 'FAILED'], description: 'Outcome at your endpoint' },
                      note: { type: 'string', maxLength: 240, description: 'Optional audit note' }
                    },
                    required: ['transactionId', 'deliveryStatus']
                  }
                },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['items']
            }
          },
          {
            name: 'get_transaction_acknowledgment_v3',
            description: 'Retrieve the acknowledgment record for a transaction (e.g. whether the receiver accepted or rejected the EDI document).',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'number', description: 'The numeric transaction ID' },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['transactionId']
            }
          },
          {
            name: 'set_transaction_acknowledgment_v3',
            description: 'Set the acknowledgment status (ACCEPTED or REJECTED) for a transaction, optionally with error messages.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'number', description: 'The numeric transaction ID' },
                status: { type: 'string', enum: ['ACCEPTED', 'REJECTED'], description: 'Acknowledgment status to set.' },
                errors: {
                  type: 'array',
                  description: 'Optional error messages explaining a REJECTED status.',
                  items: {
                    type: 'object',
                    properties: {
                      path: { type: 'string', description: 'JSON pointer to the offending field, e.g. "/message"' },
                      code: { type: 'string', description: 'Error code, e.g. "00"' },
                      message: { type: 'string', description: 'Human-readable error message' }
                    }
                  }
                },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['transactionId', 'status']
            }
          },
          // Utility endpoints
          {
            name: 'convert_data',
            description: 'Convert data between formats (e.g. raw X12 EDI ↔ Orderful JSON) without creating a transaction. Useful for translating payloads in-place.',
            inputSchema: {
              type: 'object',
              properties: {
                body: {
                  type: 'object',
                  description: 'Raw request body for POST /v3/convert. Pass through whatever the convert endpoint accepts (e.g. { "from": "x12", "to": "orderfulJson", "transactionType": "850_PURCHASE_ORDER", "message": "..." }).'
                },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['body']
            }
          },
          {
            name: 'generate_label',
            description: 'Generate a shipping label via POST /v3/labels. Pass the label request body and any query parameters; payload shape is provider-specific.',
            inputSchema: {
              type: 'object',
              properties: {
                body: {
                  type: 'object',
                  description: 'Raw request body for POST /v3/labels.'
                },
                query: {
                  type: 'object',
                  description: 'Optional query parameters (forwarded as ?key=value pairs).'
                },
                orderfulApiVersion: { type: 'string', description: 'Optional API version header override' }
              },
              required: ['body']
            }
          }
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        const handler = this.toolHandlers[name];
        if (!handler) {
          throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }

        const result = await handler(args || {});
        return {
          content: [{ type: 'text', text: result }],
        };
      } catch (error) {
        // Handle MCP errors directly
        if (error instanceof McpError) {
          throw error;
        }

        const errorData = error.response?.data;
        const status = error.response?.status;
        const errorMessage = error.message;

        // Log to stderr for the server operator
        console.error(`[Mosaic API Error] Tool: ${name} | Status: ${status}`);
        if (errorData) console.error(JSON.stringify(errorData, null, 2));

        // Construct the result for the AI model
        let toolOutput;

        if (errorData && typeof errorData === 'object') {
          toolOutput = {
            tool_execution_failed: name,
            http_status: status,
            ...errorData
          };
        } else {
          toolOutput = {
            tool_execution_failed: name,
            http_status: status,
            error_message: errorMessage,
            raw_response: errorData
          };
        }

        return {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify(toolOutput, null, 2) }],
        };
      }
    });

    // List available resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: [
          // Info resources
          {
            uri: 'info://server-info',
            name: 'Server Information',
            description: 'Information about the Orderful MCP server and its capabilities',
            mimeType: 'application/json',
          },
          {
            uri: 'info://authentication-guide',
            name: 'Authentication Guide',
            description: 'Instructions on how to obtain and use Orderful API keys',
            mimeType: 'text/markdown',
          },
          // V3 API schemas
          {
            uri: 'schema://v3/components',
            name: 'V3 API Schemas',
            description: 'OpenAPI component schemas for Mosaic V3 endpoints',
            mimeType: 'application/json',
          },
          // Documentation links
          {
            uri: 'links://orderful-documentation',
            name: 'Orderful Documentation Links',
            description: 'Links to Orderful API documentation and guides',
            mimeType: 'application/json',
          },
          {
            uri: 'links://edi-standards',
            name: 'EDI Standards and Resources',
            description: 'Links to EDI standards, specifications, and learning resources',
            mimeType: 'application/json',
          },
          {
            uri: 'links://transaction-guides',
            name: 'Transaction Processing Guides',
            description: 'Guides and best practices for EDI transaction processing',
            mimeType: 'application/json',
          },
          // Zod Schema Resources
          {
            uri: 'zod://shared',
            name: 'Shared Zod Schemas',
            description: 'Common Zod schema components used across all EDI documents (Party, Quantity, PaymentTerms, etc.)',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://po',
            name: 'Purchase Order Schema (850)',
            description: 'Zod schema for EDI 850 Purchase Order documents. Root export: PurchaseOrderSchema',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://poack',
            name: 'PO Acknowledgment Schema (855)',
            description: 'Zod schema for EDI 855 Purchase Order Acknowledgment documents. Root export: PoAckSchema',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://invoice',
            name: 'Invoice Schema (810)',
            description: 'Zod schema for EDI 810 Invoice documents. Root export: InvoiceSchema',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://asn',
            name: 'Advance Ship Notice Schema (856)',
            description: 'Zod schema for EDI 856 Advance Ship Notice documents. Root export: ShipNoticeSchema',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://pochange',
            name: 'Purchase Order Change Schema (860)',
            description: 'Zod schema for EDI 860 Purchase Order Change documents. Root export: PurchaseOrderChangeSchema',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://inventory',
            name: 'Inventory Advice Schema (846)',
            description: 'Zod schema for EDI 846 Inventory Inquiry/Advice documents. Root export: InventoryAdviceSchema',
            mimeType: 'text/typescript',
          },
        ],
      };
    });

    // Handle resource reads
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      // Map of resource URIs to their handlers
      const resourceHandlers = {
        'info://server-info': () => this.getServerInfoResource(),
        'info://authentication-guide': () => this.getAuthGuideResource(),
        'schema://v3/components': () => ({
          mimeType: 'application/json',
          text: JSON.stringify(this.readV3Schemas(), null, 2),
        }),
        'links://orderful-documentation': () => this.getOrderfulDocsResource(),
        'links://edi-standards': () => this.getEdiStandardsResource(),
        'links://transaction-guides': () => this.getTransactionGuidesResource(),
        'zod://shared': () => ({ mimeType: 'text/typescript', text: this.readZodFile('shared.zod.ts') }),
        'zod://po': () => ({ mimeType: 'text/typescript', text: this.readZodFile('po.zod.ts') }),
        'zod://poack': () => ({ mimeType: 'text/typescript', text: this.readZodFile('poAck.zod.ts') }),
        'zod://invoice': () => ({ mimeType: 'text/typescript', text: this.readZodFile('invoice.zod.ts') }),
        'zod://asn': () => ({ mimeType: 'text/typescript', text: this.readZodFile('asn.zod.ts') }),
        'zod://pochange': () => ({ mimeType: 'text/typescript', text: this.readZodFile('poChange.zod.ts') }),
        'zod://inventory': () => ({ mimeType: 'text/typescript', text: this.readZodFile('inventoryAdvice.zod.ts') }),
      };

      const handler = resourceHandlers[uri];
      if (!handler) {
        throw new McpError(ErrorCode.InvalidRequest, `Unknown resource: ${uri}`);
      }

      const result = handler();
      return {
        contents: [{ uri, ...result }],
      };
    });
  }

  // Resource content generators
  getServerInfoResource() {
    return {
      mimeType: 'application/json',
      text: JSON.stringify({
        name: 'Mosaic MCP Server',
        version: '1.0.0',
        description: 'MCP server for Orderful Mosaic APIs (V3/V4) with EDI schema understanding and shipping label support',
        capabilities: ['tools', 'resources'],
        api_base_url: this.config.baseUrl,
        organization_id: this.config.organizationId,
        supported_transaction_types: [
          '850_PURCHASE_ORDER',
          '855_PURCHASE_ORDER_ACKNOWLEDGMENT',
          '856_SHIP_NOTICE_MANIFEST',
          '810_INVOICE'
        ],
        tools: Object.keys(this.toolHandlers),
        resources: [
          'info://server-info', 'info://authentication-guide',
          'schema://v3/components',
          'links://orderful-documentation', 'links://edi-standards',
          'links://transaction-guides',
          'zod://shared', 'zod://po', 'zod://poack', 'zod://invoice', 'zod://asn',
          'zod://pochange', 'zod://inventory'
        ],
      }, null, 2),
    };
  }

  getAuthGuideResource() {
    return {
      mimeType: 'text/markdown',
      text: `# Orderful Authentication Guide

To obtain your API credentials for this MCP server, follow these steps:

1. **Log in to Orderful**: Access your account at [https://app.orderful.com](https://app.orderful.com).
2. **Navigate to Settings**: Click on the gear icon or 'Settings' in the left-hand navigation menu.
3. **API Keys**: Select 'API Keys' from the settings sub-menu.
4. **Retrieve Credentials**:
   - **Organization ID**: Found at the top of the API Keys page.
   - **API Keys**: You can create or copy existing keys for both **Test** and **Live** environments.
5. **Configure MCP**: Use these values for \`MOSAIC_API_KEY\` and \`MOSAIC_ORGANIZATION_ID\` in your environment variables.

**Note**: Always use your 'Test' key when developing integrations to avoid affecting production data.`,
    };
  }

  getOrderfulDocsResource() {
    return {
      mimeType: 'application/json',
      text: JSON.stringify({
        title: 'Orderful Documentation Links',
        description: 'Comprehensive links to Orderful API documentation and guides',
        links: [
          { title: 'Orderful Mosaic API Documentation', url: 'http://docs.orderful.com/v4/', description: 'Main Mosaic API documentation portal' },
          { title: 'Integration Overview', url: 'http://docs.orderful.com/v4/integration-overview', description: 'Complete guide for integrating with Mosaic API' },
          { title: 'Transaction Types', url: 'http://docs.orderful.com/v4/available-transaction-types', description: 'List of supported EDI transaction types' },
          { title: 'Authentication', url: 'http://docs.orderful.com/v4/authentication', description: 'How to authenticate with Orderful APIs' },
          { title: 'Best Practices', url: 'http://docs.orderful.com/v4/best-practices', description: 'EDI implementation best practices' },
          { title: 'Order to Cash Process', url: 'http://docs.orderful.com/v4/order-to-cash', description: 'Complete Order to Cash workflow guide' }
        ]
      }, null, 2),
    };
  }

  getEdiStandardsResource() {
    return {
      mimeType: 'application/json',
      text: JSON.stringify({
        title: 'EDI Standards and Resources',
        description: 'Links to EDI standards, specifications, and learning resources',
        links: [
          { title: 'EDI Basics Guide', url: 'https://www.x12.org/education/', description: 'Introduction to EDI concepts and standards' },
          { title: 'ANSI ASC X12 Standards', url: 'https://www.x12.org/', description: 'Official X12 EDI standards organization' },
          { title: 'X12 Transaction Sets', url: 'https://www.x12.org/x12org/subcommittees/x12j/', description: 'Complete list of X12 transaction sets' },
          { title: 'EDI Implementation Guide', url: 'https://www.x12.org/products/x12-implementation-guides/', description: 'Official implementation guides' },
          { title: 'EDI Testing Resources', url: 'https://www.x12.org/products/testing-tools/', description: 'EDI validation and testing tools' },
          { title: 'Retail EDI Guidelines', url: 'https://www.gs1us.org/industries/retail/edi', description: 'Retail industry EDI implementation guidelines' },
          { title: 'EDI Training Resources', url: 'https://www.x12.org/education/online-learning/', description: 'Online learning resources for EDI' }
        ]
      }, null, 2),
    };
  }

  getTransactionGuidesResource() {
    return {
      mimeType: 'application/json',
      text: JSON.stringify({
        title: 'Transaction Processing Guides',
        description: 'Guides and best practices for EDI transaction processing',
        links: [
          { title: 'Integration Prerequisites', url: 'http://docs.orderful.com/v4/integration-prerequisites', description: 'Requirements and setup for Mosaic integration' },
          { title: 'Orderful Transactions Guide', url: 'http://docs.orderful.com/v4/orderful-transactions', description: 'How Orderful processes EDI transactions' },
          { title: 'Inbound Transactions', url: 'http://docs.orderful.com/v4/inbound-transactions', description: 'Handling incoming EDI transactions' },
          { title: 'Outbound Transactions', url: 'http://docs.orderful.com/v4/outbound-transactions', description: 'Sending outgoing EDI transactions' },
          { title: 'Mosaic Best Practices', url: 'http://docs.orderful.com/v4/best-practices', description: 'Best practices for using the Mosaic API' },
          { title: 'Pagination Guide', url: 'http://docs.orderful.com/v4/pagination', description: 'How to handle paginated API responses' },
          { title: 'Filtering Transactions', url: 'http://docs.orderful.com/v4/filtering', description: 'How to filter and search transactions' }
        ]
      }, null, 2),
    };
  }

  // Input validation helpers
  validateRequired(params, fields, toolName) {
    const missing = fields.filter(f => params[f] === undefined || params[f] === null);
    if (missing.length > 0) {
      throw new McpError(
        ErrorCode.InvalidParams,
        `${toolName} requires: ${missing.join(', ')}`
      );
    }
  }

  // API Methods
  async createTransaction(params) {
    this.validateRequired(params, ['type', 'stream', 'message', 'senderId', 'receiverId'], 'create_transaction');

    // Safety: Only allow test stream transactions
    if (params.stream !== 'test') {
      throw new McpError(
        ErrorCode.InvalidParams,
        'Safety restriction: Only test stream transactions are allowed. Set stream to "test".'
      );
    }

    const headers = {};
    if (params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }

    // Ensure message is an object (parse if string)
    const message = typeof params.message === 'string'
      ? JSON.parse(params.message)
      : params.message;

    const response = await this.httpClient.post('/transactions', {
      type: params.type,
      stream: params.stream,
      message,
      senderId: params.senderId,
      receiverId: params.receiverId
    }, { headers });

    return response.data;
  }

  async acceptDelivery(params) {
    this.validateRequired(params, ['transactionId', 'deliveryId', 'note'], 'accept_delivery');

    const headers = {};
    if (params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }

    const response = await this.httpClient.post(
      `/transactions/${params.transactionId}/deliveries/${params.deliveryId}/accept`,
      { note: params.note },
      { headers }
    );

    return response.data;
  }

  async failDelivery(params) {
    this.validateRequired(params, ['transactionId', 'deliveryId', 'note'], 'fail_delivery');

    const headers = {};
    if (params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }

    const response = await this.httpClient.post(
      `/transactions/${params.transactionId}/deliveries/${params.deliveryId}/fail`,
      { note: params.note },
      { headers }
    );

    return response.data;
  }

  async getDelivery(params) {
    this.validateRequired(params, ['transactionId', 'deliveryId'], 'get_delivery');

    const headers = {};
    if (params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }

    const response = await this.httpClient.get(
      `/transactions/${params.transactionId}/deliveries/${params.deliveryId}`,
      { headers }
    );

    return response.data;
  }

  async listInboxTransactions(params) {
    this.validateRequired(params, ['inboxId'], 'list_inbox_transactions');

    const headers = {};
    if (params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }

    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.cursor) queryParams.append('cursor', params.cursor);

    const query = queryParams.toString();
    const url = `/inboxes/${params.inboxId}/transactions${query ? '?' + query : ''}`;

    const response = await this.httpClient.get(url, { headers });
    return response.data;
  }

  // Composite Transactions (legacy unversioned /transactions endpoints)

  buildLegacyHeaders(params) {
    const headers = {};
    if (params && params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }
    return headers;
  }

  async listTransactions(params = {}) {
    const headers = this.buildLegacyHeaders(params);
    const qp = new URLSearchParams();

    const scalar = ['prevCursor', 'nextCursor', 'limit', 'createdAtStart', 'createdAtEnd'];
    for (const key of scalar) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        qp.append(key, String(params[key]));
      }
    }

    const arrayKeys = [
      'direction', 'businessNumber', 'transactionType',
      'validationStatus', 'deliveryStatus', 'acknowledgmentStatus',
      'stream', 'ownerIsaId', 'partnerIsaId',
    ];
    for (const key of arrayKeys) {
      const val = params[key];
      if (val === undefined || val === null) continue;
      const arr = Array.isArray(val) ? val : [val];
      for (const item of arr) qp.append(key, String(item));
    }

    const qs = qp.toString();
    const url = `/transactions${qs ? '?' + qs : ''}`;
    const response = await this.httpClient.get(url, { headers });
    return response.data;
  }

  async getTransaction(params) {
    this.validateRequired(params, ['transactionId'], 'get_transaction');
    const headers = this.buildLegacyHeaders(params);
    const response = await this.httpClient.get(
      `/transactions/${params.transactionId}`,
      { headers }
    );
    return response.data;
  }

  async getCompositeTransaction(params) {
    this.validateRequired(params, ['compositeTransactionId'], 'get_composite_transaction');
    const headers = this.buildLegacyHeaders(params);
    const response = await this.httpClient.get(
      `/transactions/${params.compositeTransactionId}`,
      { headers }
    );
    return response.data;
  }

  async getTransactionErrors(params) {
    this.validateRequired(params, ['compositeTransactionId'], 'get_transaction_errors');
    const headers = this.buildLegacyHeaders(params);
    const response = await this.httpClient.get(
      `/transactions/${params.compositeTransactionId}/errors`,
      { headers }
    );
    return response.data;
  }

  // V3 API Methods
  async listRelationshipsV3(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.autoSend) queryParams.append('autoSend', params.autoSend);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.prevCursor) queryParams.append('prevCursor', params.prevCursor);
    if (params.nextCursor) queryParams.append('nextCursor', params.nextCursor);

    const query = queryParams.toString();
    const response = await this.httpClient.get(`/v3/relationships${query ? '?' + query : ''}`);
    return response.data;
  }

  async getOrganizationMeV3() {
    const response = await this.httpClient.get('/v3/organizations/me');
    return response.data;
  }

  // ----- V3 Transaction methods (history / retrieval / creation / ack) -----

  buildV3Headers(params) {
    const headers = {};
    if (params && params.orderfulApiVersion) {
      headers['orderful-api-version'] = params.orderfulApiVersion;
    }
    return headers;
  }

  async listTransactionsV3(params = {}) {
    const headers = this.buildV3Headers(params);
    const qp = new URLSearchParams();

    const scalar = [
      'prevCursor', 'nextCursor', 'createdAt',
      'referenceIdentifier',
      'senderInterchangeReferenceIdentifier', 'senderGroupReferenceIdentifier', 'senderTransactionReferenceIdentifier',
      'receiverInterchangeReferenceIdentifier', 'receiverGroupReferenceIdentifier', 'receiverTransactionReferenceIdentifier',
    ];
    for (const key of scalar) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        qp.append(key, String(params[key]));
      }
    }

    const arrayKeys = ['stream', 'businessNumber', 'transactionType', 'validationStatus', 'deliveryStatus', 'acknowledgmentStatus', 'senderIsaId', 'receiverIsaId'];
    for (const key of arrayKeys) {
      const val = params[key];
      if (val === undefined || val === null) continue;
      const arr = Array.isArray(val) ? val : [val];
      for (const item of arr) qp.append(key, String(item));
    }

    const qs = qp.toString();
    const url = `/v3/transactions${qs ? '?' + qs : ''}`;
    const response = await this.httpClient.get(url, { headers });
    return response.data;
  }

  async getTransactionV3(params) {
    this.validateRequired(params, ['transactionId'], 'get_transaction_v3');
    const headers = this.buildV3Headers(params);
    const qp = new URLSearchParams();
    if (params.expand) qp.append('expand', params.expand);
    const qs = qp.toString();
    const url = `/v3/transactions/${params.transactionId}${qs ? '?' + qs : ''}`;
    const response = await this.httpClient.get(url, { headers });
    return response.data;
  }

  async getTransactionMessageV3(params) {
    this.validateRequired(params, ['transactionId'], 'get_transaction_message_v3');
    const headers = this.buildV3Headers(params);
    const response = await this.httpClient.get(
      `/v3/transactions/${params.transactionId}/message`,
      { headers }
    );
    return response.data;
  }

  async createTransactionV3(params) {
    this.validateRequired(params, ['type', 'stream', 'sender', 'receiver'], 'create_transaction_v3');

    if (String(params.stream).toUpperCase() !== 'TEST') {
      throw new McpError(
        ErrorCode.InvalidParams,
        'Safety restriction: Only TEST stream transactions are allowed. Set stream to "TEST".'
      );
    }
    if (!params.message && !params.summary) {
      throw new McpError(
        ErrorCode.InvalidParams,
        'create_transaction_v3 requires either "message" or "summary".'
      );
    }

    const headers = this.buildV3Headers(params);

    const body = {
      type: params.type,
      stream: params.stream,
      sender: params.sender,
      receiver: params.receiver,
    };
    if (params.message !== undefined) {
      body.message = typeof params.message === 'string' ? JSON.parse(params.message) : params.message;
    }
    if (params.summary !== undefined) {
      body.summary = typeof params.summary === 'string' ? JSON.parse(params.summary) : params.summary;
    }

    const response = await this.httpClient.post('/v3/transactions', body, { headers });
    return response.data;
  }

  async createTransactionRawV3(params) {
    this.validateRequired(params, ['stream'], 'create_transaction_raw_v3');

    if (String(params.stream).toUpperCase() !== 'TEST') {
      throw new McpError(
        ErrorCode.InvalidParams,
        'Safety restriction: Only TEST stream transactions are allowed. Set stream to "TEST".'
      );
    }

    const headers = this.buildV3Headers(params);

    let body;
    if (params.body && typeof params.body === 'object') {
      body = params.body;
    } else {
      body = {
        stream: params.stream,
      };
      if (params.sender) body.sender = params.sender;
      if (params.receiver) body.receiver = params.receiver;
      if (params.rawMessage !== undefined) body.message = params.rawMessage;
    }

    const response = await this.httpClient.post('/v3/transactions/raw', body, { headers });
    return response.data;
  }

  async confirmDeliveryV3(params) {
    this.validateRequired(params, ['items'], 'confirm_delivery_v3');
    if (!Array.isArray(params.items) || params.items.length === 0) {
      throw new McpError(ErrorCode.InvalidParams, 'confirm_delivery_v3 requires a non-empty "items" array.');
    }
    const headers = this.buildV3Headers(params);
    const response = await this.httpClient.post('/v3/transactions/confirm-delivery', params.items, { headers });
    return response.data;
  }

  async getTransactionAcknowledgmentV3(params) {
    this.validateRequired(params, ['transactionId'], 'get_transaction_acknowledgment_v3');
    const headers = this.buildV3Headers(params);
    const response = await this.httpClient.get(
      `/v3/transactions/${params.transactionId}/acknowledgment`,
      { headers }
    );
    return response.data;
  }

  async setTransactionAcknowledgmentV3(params) {
    this.validateRequired(params, ['transactionId', 'status'], 'set_transaction_acknowledgment_v3');
    const status = String(params.status).toUpperCase();
    if (status !== 'ACCEPTED' && status !== 'REJECTED') {
      throw new McpError(ErrorCode.InvalidParams, 'status must be ACCEPTED or REJECTED.');
    }
    const headers = this.buildV3Headers(params);
    const body = { status };
    if (params.errors !== undefined) body.errors = params.errors;
    const response = await this.httpClient.post(
      `/v3/transactions/${params.transactionId}/acknowledgment`,
      body,
      { headers }
    );
    return response.data;
  }

  async convertData(params) {
    this.validateRequired(params, ['body'], 'convert_data');
    const headers = this.buildV3Headers(params);
    const response = await this.httpClient.post('/v3/convert', params.body, { headers });
    return response.data;
  }

  async generateLabel(params) {
    this.validateRequired(params, ['body'], 'generate_label');
    const headers = this.buildV3Headers(params);
    const qp = new URLSearchParams();
    if (params.query && typeof params.query === 'object') {
      for (const [k, v] of Object.entries(params.query)) {
        if (v === undefined || v === null) continue;
        if (Array.isArray(v)) {
          for (const item of v) qp.append(k, String(item));
        } else {
          qp.append(k, String(v));
        }
      }
    }
    const qs = qp.toString();
    const url = `/v3/labels${qs ? '?' + qs : ''}`;
    const response = await this.httpClient.post(url, params.body, { headers });
    return response.data;
  }

  // Helper to read zod files
  readZodFile(filename) {
    try {
      const filePath = path.join(__dirname, 'zod', filename);
      return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
      console.error(`Error reading zod file ${filename}:`, error.message);
      return `Error: Could not read schema file ${filename}`;
    }
  }

  // Helper to read V3 schemas from v3Docs.json
  readV3Schemas() {
    try {
      const filePath = path.join(__dirname, 'referenceResources', 'v3Docs.json');
      const content = fs.readFileSync(filePath, 'utf8');
      const docs = JSON.parse(content);
      return docs.components?.schemas || {};
    } catch (error) {
      console.error('Error reading V3 schemas:', error.message);
      return { error: 'Could not read V3 schemas' };
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Mosaic MCP server started');

    // Graceful shutdown handling
    const shutdown = async () => {
      console.error('Shutting down Mosaic MCP server...');
      await this.server.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }
}

// Run the server
const server = new OrderfulMCPServer();
server.run().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
