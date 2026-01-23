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
      list_relationships_v3: async (args) => {
        const result = await this.listRelationshipsV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_organization_me_v3: async () => {
        const result = await this.getOrganizationMeV3();
        return JSON.stringify(result, null, 2);
      },
      convert_data_v3: async (args) => {
        const result = await this.convertDataV3(args);
        return typeof result === 'string' ? result : JSON.stringify(result, null, 2);
      },
      list_transactions_v3: async (args) => {
        const result = await this.listTransactionsV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction_v3: async (args) => {
        const result = await this.getTransactionByIdV3(args);
        return JSON.stringify(result, null, 2);
      },
      get_transaction_message_v3: async (args) => {
        const result = await this.getTransactionMessageV3(args);
        return JSON.stringify(result, null, 2);
      },
      generate_label_v3: async (args) => {
        const result = await this.generateLabelV3(args);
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
          {
            name: 'convert_data_v3',
            description: 'Convert between JSON and X12 EDI formats. Useful for translating human-readable JSON to/from raw EDI data.',
            inputSchema: {
              type: 'object',
              properties: {
                content: {
                  type: 'string',
                  description: 'The data to convert (JSON string or X12 EDI string)'
                },
                contentType: {
                  type: 'string',
                  enum: ['application/edi-x12', 'application/json'],
                  description: 'Format of the input data'
                },
                accept: {
                  type: 'string',
                  enum: ['application/edi-x12', 'application/json'],
                  description: 'Desired format of the output'
                }
              },
              required: ['content', 'contentType', 'accept']
            }
          },
          {
            name: 'list_transactions_v3',
            description: 'List and filter transactions with comprehensive filtering options including stream, status, type, and date ranges.',
            inputSchema: {
              type: 'object',
              properties: {
                prevCursor: { type: 'string', description: 'Pagination cursor for previous page' },
                nextCursor: { type: 'string', description: 'Pagination cursor for next page' },
                createdAt: { type: 'string', description: 'ISO-8601 date filter (e.g., "2024-01-01")' },
                stream: {
                  type: 'array',
                  items: { type: 'string', enum: ['TEST', 'LIVE'] },
                  description: 'Filter by environment stream'
                },
                businessNumber: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Filter by business numbers (up to 5)'
                },
                transactionType: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Filter by transaction types (up to 5)'
                },
                validationStatus: {
                  type: 'array',
                  items: { type: 'string', enum: ['PROCESSING', 'VALID', 'INVALID'] },
                  description: 'Filter by validation status'
                },
                deliveryStatus: {
                  type: 'array',
                  items: { type: 'string', enum: ['PENDING', 'SENT', 'DELIVERED', 'FAILED'] },
                  description: 'Filter by delivery status'
                },
                acknowledgmentStatus: {
                  type: 'array',
                  items: { type: 'string', enum: ['NOT_ACKNOWLEDGED', 'ACCEPTED', 'REJECTED', 'OVERDUE', 'ACCEPTED_WITH_ERRORS'] },
                  description: 'Filter by functional acknowledgment status'
                }
              }
            }
          },
          {
            name: 'get_transaction_v3',
            description: 'Retrieve a specific transaction by ID with optional message expansion.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'number', description: 'The numeric transaction ID' },
                expand: { type: 'string', enum: ['message'], description: 'Set to "message" to include the full message content in response' }
              },
              required: ['transactionId']
            }
          },
          {
            name: 'get_transaction_message_v3',
            description: 'Retrieve the full message content (JSON body) for a specific transaction.',
            inputSchema: {
              type: 'object',
              properties: {
                transactionId: { type: 'number', description: 'The numeric transaction ID' }
              },
              required: ['transactionId']
            }
          },
          {
            name: 'generate_label_v3',
            description: 'Generate UCC-128 shipping labels in PDF or ZPL format. Use the links://label-templates resource for available templates and required fields.',
            inputSchema: {
              type: 'object',
              properties: {
                labelData: {
                  type: 'object',
                  description: 'Label data object or array of objects with shipping details'
                },
                format: { type: 'string', enum: ['pdf', 'zpl'], default: 'pdf', description: 'Output format' },
                skipValidation: { type: 'boolean', default: false, description: 'Skip label data validation' }
              },
              required: ['labelData']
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
          {
            uri: 'links://label-templates',
            name: 'Label Template Directory',
            description: 'Orderful Certified UCC-128 Label Templates and documentation',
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
            description: 'Zod schema for EDI 850 Purchase Order documents',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://poack',
            name: 'PO Acknowledgment Schema (855)',
            description: 'Zod schema for EDI 855 Purchase Order Acknowledgment documents',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://invoice',
            name: 'Invoice Schema (810)',
            description: 'Zod schema for EDI 810 Invoice documents',
            mimeType: 'text/typescript',
          },
          {
            uri: 'zod://asn',
            name: 'Advance Ship Notice Schema (856)',
            description: 'Zod schema for EDI 856 Advance Ship Notice documents',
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
        'links://label-templates': () => this.getLabelTemplatesResource(),
        'zod://shared': () => ({ mimeType: 'text/typescript', text: this.readZodFile('shared.zod.ts') }),
        'zod://po': () => ({ mimeType: 'text/typescript', text: this.readZodFile('po.zod.ts') }),
        'zod://poack': () => ({ mimeType: 'text/typescript', text: this.readZodFile('poAck.zod.ts') }),
        'zod://invoice': () => ({ mimeType: 'text/typescript', text: this.readZodFile('invoice.zod.ts') }),
        'zod://asn': () => ({ mimeType: 'text/typescript', text: this.readZodFile('asn.zod.ts') }),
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
          'links://transaction-guides', 'links://label-templates',
          'zod://shared', 'zod://po', 'zod://poack', 'zod://invoice', 'zod://asn'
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

  getLabelTemplatesResource() {
    return {
      mimeType: 'application/json',
      text: JSON.stringify({
        title: 'Label Template Directory',
        description: 'Certified UCC-128 Label Templates from Orderful',
        links: [
          {
            title: 'Label Template Public Directory',
            url: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRLYWKCFxKBd_qLxrzhaVNSyVyYAKEYbazHsaLIoHfXdT_kbp_E4-L7Zxxl4mZGNPYOUO9BcVXClCWO/pubhtml',
            description: 'Comprehensive list of available label templates and required data fields for the /labels endpoint.'
          }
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

    // Ensure message is properly formatted
    const message = typeof params.message === 'string'
      ? params.message
      : JSON.stringify(params.message);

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

  async convertDataV3(params) {
    this.validateRequired(params, ['content', 'contentType', 'accept'], 'convert_data_v3');

    const response = await this.httpClient.post('/v3/convert', params.content, {
      headers: {
        'Content-Type': params.contentType,
        'Accept': params.accept,
      },
    });
    return response.data;
  }

  async listTransactionsV3(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.prevCursor) queryParams.append('prevCursor', params.prevCursor);
    if (params.nextCursor) queryParams.append('nextCursor', params.nextCursor);
    if (params.createdAt) queryParams.append('createdAt', params.createdAt);
    if (params.referenceIdentifier) queryParams.append('referenceIdentifier', params.referenceIdentifier);

    // Array fields
    const arrayFields = [
      'stream', 'businessNumber', 'transactionType',
      'validationStatus', 'deliveryStatus', 'acknowledgmentStatus',
      'senderIsaId', 'receiverIsaId'
    ];

    for (const field of arrayFields) {
      if (params[field] && Array.isArray(params[field])) {
        params[field].forEach(val => queryParams.append(field, val));
      }
    }

    const query = queryParams.toString();
    const response = await this.httpClient.get(`/v3/transactions${query ? '?' + query : ''}`);
    return response.data;
  }

  async getTransactionByIdV3(params) {
    this.validateRequired(params, ['transactionId'], 'get_transaction_v3');

    const queryParams = new URLSearchParams();
    if (params.expand) queryParams.append('expand', params.expand);

    const query = queryParams.toString();
    const response = await this.httpClient.get(`/v3/transactions/${params.transactionId}${query ? '?' + query : ''}`);
    return response.data;
  }

  async getTransactionMessageV3(params) {
    this.validateRequired(params, ['transactionId'], 'get_transaction_message_v3');

    const response = await this.httpClient.get(`/v3/transactions/${params.transactionId}/message`);
    return response.data;
  }

  async generateLabelV3(params) {
    this.validateRequired(params, ['labelData'], 'generate_label_v3');

    const queryParams = new URLSearchParams();
    if (params.format) queryParams.append('format', params.format);
    if (params.skipValidation !== undefined) queryParams.append('skipValidation', params.skipValidation.toString());

    const query = queryParams.toString();
    const response = await this.httpClient.post(`/v3/labels${query ? '?' + query : ''}`, params.labelData);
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
