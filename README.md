# Mosaic MCP Server

An MCP (Model Context Protocol) server for Orderful's Mosaic transaction APIs with comprehensive EDI schema understanding. This server provides AI models with secure access to create and manage EDI transactions while understanding the structure of Purchase Order and other EDI document schemas.

## Features

### Transaction Management
- **create_transaction**: Create EDI transactions (850 Purchase Orders, 855 Acknowledgments, 856 Ship Notices, 810 Invoices)
- **accept_delivery**: Accept transaction deliveries with notes
- **fail_delivery**: Fail transaction deliveries with notes
- **get_delivery**: Retrieve delivery details and status
- **list_inbox_transactions**: Get transactions from specific inboxes

### Composite Transactions (legacy unversioned `/transactions`)
- **list_transactions**: List composite transactions with filters (direction, business number, type, stream, ISA IDs, statuses, createdAt range)
- **get_transaction**: Get composite transaction by numeric EDI transaction ID
- **get_composite_transaction**: Get composite transaction by UUID
- **get_transaction_errors**: Get integration-payload or validation errors for a composite transaction

> **Auth caveat**: these four endpoints require WEB_ANY bearer-token auth with an acting-org context. Calls authenticated only via `orderful-api-key` return 403. Use the v3 equivalents (`list_transactions_v3`, `get_transaction_v3`) for API-key workflows.

### V3 API Support
- **list_relationships_v3**: Paginated list of trading partner Relationships
- **get_organization_me_v3**: Your Organization details (ISA IDs, accounts)
- **list_transactions_v3**: Historical transaction search with filters (date range, stream, sender/receiver ISA, type, business number, validation/delivery/acknowledgment status, reference identifiers)
- **get_transaction_v3**: Retrieve a single transaction, optionally with `expand=message`
- **get_transaction_message_v3**: Retrieve the Orderful JSON message payload for a transaction
- **create_transaction_v3**: V3 create flow with sender/receiver objects (TEST stream only)
- **create_transaction_raw_v3**: Create a transaction from raw EDI (e.g. raw X12) (TEST stream only)
- **confirm_delivery_v3**: Batch confirm delivery status (`DELIVERED` / `FAILED`) for one or more transactions
- **get_transaction_acknowledgment_v3**: Get acknowledgment record for a transaction
- **set_transaction_acknowledgment_v3**: Set acknowledgment status (`ACCEPTED` / `REJECTED`) with optional error messages
- **convert_data**: Convert between formats (e.g. raw X12 ↔ Orderful JSON) via `/v3/convert`
- **generate_label**: Generate a shipping label via `/v3/labels`

### Schema Understanding
- **Purchase Order Schema**: Detailed Zod schema for EDI 850 Purchase Order structure
- **Acknowledgment Schema**: Detailed Zod schema for EDI 855 Purchase Order Acknowledgment structure
- **Ship Notice Schema**: Detailed Zod schema for EDI 856 Advance Ship Notice structure
- **Invoice Schema**: Detailed Zod schema for EDI 810 Invoice structure

### Resources
- **info://server-info**: Server capabilities and configuration
- **info://authentication-guide**: Instructions on how to obtain Orderful API keys
- **schema://purchase-order**: Primary Purchase Order Zod schema
- **schema://purchase-order-acknowledgment**: Primary PO Acknowledgment Zod schema
- **schema://advance-ship-notice**: Primary Advance Ship Notice Zod schema
- **schema://invoice**: Primary Invoice Zod schema
- **schema://v3/components**: OpenAPI component schemas for Mosaic V3 endpoints
- **links://orderful-documentation**: Links to Orderful Mosaic API documentation
- **links://edi-standards**: Links to EDI standards and X12 specifications
- **links://transaction-guides**: Guides for Mosaic API integration and best practices
- **links://label-templates**: Directory of certified UCC-128 label templates
- **zod://shared**: Common Zod schema components for EDI
- **zod://po**: Purchase Order (850) Zod file
- **zod://poack**: PO Acknowledgment (855) Zod file
- **zod://invoice**: Invoice (810) Zod file
- **zod://asn**: Advance Ship Notice (856) Zod file

## Quick Start (Direct from GitHub)

The easiest way to use this MCP server is directly from GitHub without downloading anything.

### Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "mosaic": {
      "command": "npx",
      "args": ["github:Will-orderful/mosaicMCP"],
      "env": {
        "MOSAIC_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Claude Code

Add to your Claude Code MCP settings:

```json
{
  "mcpServers": {
    "mosaic": {
      "command": "npx",
      "args": ["github:Will-orderful/mosaicMCP"],
      "env": {
        "MOSAIC_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Cursor

Add to your Cursor MCP config (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "mosaic": {
      "command": "npx",
      "args": ["github:Will-orderful/mosaicMCP"],
      "env": {
        "MOSAIC_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Windsurf

Add to your Windsurf MCP config (`~/.codeium/windsurf/mcp_config.json`):

```json
{
  "mcpServers": {
    "mosaic": {
      "command": "npx",
      "args": ["github:Will-orderful/mosaicMCP"],
      "env": {
        "MOSAIC_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Cline (VS Code Extension)

Add to your VS Code settings (`settings.json`):

```json
{
  "cline.mcpServers": {
    "mosaic": {
      "command": "npx",
      "args": ["github:Will-orderful/mosaicMCP"],
      "env": {
        "MOSAIC_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Continue.dev

Add to your Continue config (`~/.continue/config.json`):

```json
{
  "mcpServers": [
    {
      "name": "mosaic",
      "command": "npx",
      "args": ["github:Will-orderful/mosaicMCP"],
      "env": {
        "MOSAIC_API_KEY": "your-api-key-here"
      }
    }
  ]
}
```

### Zed

Add to your Zed settings (`~/.config/zed/settings.json`):

```json
{
  "context_servers": {
    "mosaic": {
      "command": {
        "path": "npx",
        "args": ["github:Will-orderful/mosaicMCP"],
        "env": {
          "MOSAIC_API_KEY": "your-api-key-here"
        }
      }
    }
  }
}
```

---

Replace `your-api-key-here` with your Orderful API key. See the [Authentication Guide](#obtaining-api-credentials) below for how to get your API key.

> **Note**: MCP (Model Context Protocol) is supported by these tools regardless of which LLM backend you use (Claude, GPT-4, Gemini, etc.).

## Local Installation (Alternative)

If you prefer to run locally or need to modify the server:

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration (Local Installation)

1. Copy the environment template:
   ```bash
   cp env-example.txt .env
   ```

2. Edit `.env` with your Orderful API credentials:
   ```bash
   MOSAIC_API_KEY=your_actual_api_key_here
   MOSAIC_API_BASE_URL=https://api.orderful.com  # Optional, defaults to production API
   MOSAIC_ORGANIZATION_ID=your_org_id_here       # Optional, if required by your setup
   ```

## Obtaining API Credentials

To get your Orderful API credentials:

1. Log in to Orderful at [https://app.orderful.com](https://app.orderful.com)
2. Navigate to **Settings** (gear icon in the left menu)
3. Select **API Keys** from the settings sub-menu
4. Your **Organization ID** is displayed at the top of the page
5. Create or copy an existing API key (use **Test** keys for development)

**Note**: Always use your Test API key when developing integrations to avoid affecting production data.

## Usage

### Running the Server

Start the MCP server using:
```bash
npm start
```

Or directly with Node.js:
```bash
node server.js
```

### Connecting to MCP Clients

This server uses stdio transport, making it compatible with MCP clients that support stdio connections. The server will start and wait for MCP protocol messages.

### Example Usage

Once connected to an MCP-compatible client (like Claude Desktop or other MCP hosts), you can:

#### Creating Transactions:
```javascript
// Create a purchase order
create_transaction({
  type: "850_PURCHASE_ORDER",
  stream: "test",
  message: {
    purpose: "original",
    purchaseOrderType: "standalone",
    purchaseOrderNumber: "PO-12345",
    purchaseOrderDate: "2025-01-15",
    // ... full purchase order structure
  },
  senderId: "BUYER001",
  receiverId: "SUPPLIER001"
})
```

#### Managing Deliveries:
```javascript
// Accept a delivery
accept_delivery({
  transactionId: 12345,
  deliveryId: "delivery-uuid",
  note: "Order received successfully"
})

// Get delivery details
get_delivery({
  transactionId: 12345,
  deliveryId: "delivery-uuid"
})
```

#### Understanding Schemas:
```javascript
// Get purchase order schema details
read_resource({
  uri: "schema://purchase-order"
})
```

#### Authentication Help:
```javascript
// Learn how to obtain your API keys
read_resource({
  uri: "info://authentication-guide"
})
```

#### Accessing Documentation Links:
```javascript
// Get Orderful Mosaic API documentation links
read_resource({
  uri: "links://orderful-documentation"
})

// Find EDI standards and specifications
read_resource({
  uri: "links://edi-standards"
})

// Access Mosaic integration guides
read_resource({
  uri: "links://transaction-guides"
})

// Access the Label Template Directory
read_resource({
  uri: "links://label-templates"
})
```

#### Underlying Zod Schemas:
```javascript
// Read the primary Purchase Order Zod schema
read_resource({
  uri: "zod://po"
})

// Read shared schema components (Parties, Quantities, etc.)
read_resource({
  uri: "zod://shared"
})
```

#### Inbox Management:
```javascript
// List transactions in an inbox
list_inbox_transactions({
  inboxId: 123,
  limit: 50
})
```

#### V3 API Usage Examples:

**List Relationships:**
```javascript
list_relationships_v3({
  autoSend: "ENABLED",
  limit: 10
})
```

**Convert Data:**
```javascript
convert_data_v3({
  content: { /* JSON object */ },
  contentType: "application/json",
  accept: "application/edi-x12"
})
```

**Generate Label:**
```javascript
generate_label_v3({
  labelData: {
    type: "WALMART_PALLET_SINGLE",
    shipFrom: { name: "Your Company", ... },
    shipTo: { name: "Walmart DC", ... },
    // ... rest of label data
  },
  format: "pdf"
})
```

## API Endpoints Supported

### Transaction Endpoints
- `POST /transactions` - Create a new EDI transaction
- `POST /transactions/{transactionId}/deliveries/{deliveryId}/accept` - Accept a delivery
- `POST /transactions/{transactionId}/deliveries/{deliveryId}/fail` - Fail a delivery
- `GET /transactions/{transactionId}/deliveries/{deliveryId}` - Get delivery details
- `GET /inboxes/{inboxId}/transactions` - List transactions in an inbox

### V3 API Endpoints
- `GET /v3/relationships` - List relationships
- `GET /v3/organizations/me` - Get own organization details
- `GET /v3/transactions` - List/search transactions
- `GET /v3/transactions/{transactionId}` - Get a transaction
- `GET /v3/transactions/{transactionId}/message` - Get transaction message
- `POST /v3/transactions` - Create a transaction (V3)
- `POST /v3/transactions/raw` - Create from raw EDI
- `POST /v3/transactions/confirm-delivery` - Batch confirm delivery
- `GET /v3/transactions/{transactionId}/acknowledgment` - Get acknowledgment
- `POST /v3/transactions/{transactionId}/acknowledgment` - Set acknowledgment
- `POST /v3/convert` - Convert data between formats
- `POST /v3/labels` - Generate shipping label

> **Note on `list_transactions_v3` date filter**: the `createdAt` query uses interval notation `[startISO,endISO)`. Example: `createdAt=[2026-04-15T00:00:00Z,2026-05-15T23:59:59Z)`.

> **Safety**: `create_transaction`, `create_transaction_v3`, and `create_transaction_raw_v3` only allow the TEST stream — live is blocked client-side.

## Purchase Order Schema Structure

The server provides comprehensive understanding of the Purchase Order schema (EDI 850) with these key components:

### Header Information
- **purpose**: Transaction purpose (original, cancellation, change, etc.)
- **purchaseOrderType**: Type of order (standalone, dropship, blanket, etc.)
- **purchaseOrderNumber**: Unique order identifier
- **purchaseOrderDate**: Order issuance date

### Parties
- **buyer**: Purchasing party information
- **shipTo**: Delivery destination
- **billTo**: Billing location
- **supplier**: Product/service provider
- **accountsPayable**: Payment processing party

### Line Items
- **purchaseOrderLineId**: Line item identifier
- **quantity**: Ordered quantity
- **unitCostPrice**: Pricing information
- **productIds**: Product identification (SKU, UPC, etc.)
- **productAttributes**: Product specifications
- **references**: Line-level reference numbers

### Financial Information
- **buyersCurrency/sellersCurrency**: Currency specifications
- **termsOfSale**: Payment terms
- **taxes**: Tax calculations
- **allowances/charges**: Adjustments to order total

### Logistics
- **carrierDetails**: Shipping and routing information
- **dates**: Various order-related dates
- **packaging**: Packaging requirements

## Project Structure

```
.
├── package.json           # Project configuration and dependencies
├── server.js              # Main MCP server implementation
├── env-example.txt        # Environment configuration template
├── referenceResources/
│   └── docs.json         # OpenAPI specification for supported endpoints
├── zod/                  # Zod schema definitions
│   ├── po.zod.ts         # Purchase Order schema
│   ├── poAck.zod.ts      # Purchase Order Acknowledgment schema
│   ├── asn.zod.ts        # Advance Ship Notice schema
│   ├── invoice.zod.ts    # Invoice schema
│   └── shared.zod.ts     # Shared schema components
└── README.md             # This documentation
```

## Supported Transaction Types

- **850_PURCHASE_ORDER**: Purchase Order transactions
- **855_PURCHASE_ORDER_ACKNOWLEDGMENT**: Purchase Order Acknowledgments
- **856_SHIP_NOTICE_MANIFEST**: Advance Ship Notices
- **810_INVOICE**: Invoice transactions

## Requirements

- Node.js 18.0.0 or higher
- npm for package management
- Valid Orderful API credentials

## License

MIT License - feel free to use this code as a starting point for your own MCP servers.