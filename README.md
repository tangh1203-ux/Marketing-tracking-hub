# Marketing Campaign Tracking Hub

An integrated marketing campaign data tracking system that provides real-time analytics for Customer Acquisition Cost (CAC), Return on Ad Spend (ROAS), and signup conversion rates through a comprehensive REST API.

## Features

- **Campaign Management**: Create, update, and manage marketing campaigns across multiple channels
- **Event Tracking**: Track user interactions including clicks, impressions, and page views
- **Conversion Tracking**: Monitor signup conversions and revenue attribution
- **Real-time Analytics**: Automatic calculation of key metrics:
  - **CAC (Customer Acquisition Cost)**: Total spend divided by conversions
  - **ROAS (Return on Ad Spend)**: Revenue divided by ad spend
  - **Conversion Rate**: Signup rate from total clicks
  - **CPC (Cost Per Click)**: Average cost per click
  - **CPM (Cost Per Mille)**: Cost per 1000 impressions
- **Aggregated Reporting**: View performance across all campaigns with filters
- **UTM Parameter Support**: Full support for UTM tracking parameters

## Tech Stack

- **Backend**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Validation**: express-validator
- **Logging**: Winston

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/Marketing-tracking-hub.git
cd Marketing-tracking-hub
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://username:password@localhost:5432/marketing_tracking?schema=public"
API_KEY=your_secret_api_key_here
LOG_LEVEL=info
```

4. Set up the database:
```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate
```

5. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Campaign Management

**Create Campaign**
```http
POST /api/campaigns
Content-Type: application/json

{
  "name": "Summer Sale 2024",
  "description": "Q2 promotional campaign",
  "source": "google_ads",
  "medium": "cpc",
  "startDate": "2024-06-01T00:00:00Z",
  "endDate": "2024-08-31T23:59:59Z",
  "budget": 10000.00,
  "status": "active"
}
```

**Get All Campaigns**
```http
GET /api/campaigns?source=google_ads&status=active
```

**Get Campaign by ID**
```http
GET /api/campaigns/{campaignId}
```

**Update Campaign**
```http
PUT /api/campaigns/{campaignId}
Content-Type: application/json

{
  "budget": 15000.00,
  "status": "paused"
}
```

**Delete Campaign**
```http
DELETE /api/campaigns/{campaignId}
```

#### Event Tracking

**Track Event**
```http
POST /api/tracking/event
Content-Type: application/json

{
  "campaignId": "uuid-here",
  "eventType": "click",
  "sessionId": "session-123",
  "userId": "user-456",
  "utmSource": "google",
  "utmMedium": "cpc",
  "utmCampaign": "summer_sale",
  "metadata": {
    "landing_page": "/products",
    "device": "mobile"
  }
}
```

Common event types:
- `impression`: Ad impression
- `click`: Click on ad or link
- `page_view`: Page view
- `signup_initiated`: User started signup process

**Get Campaign Events**
```http
GET /api/tracking/campaigns/{campaignId}/events?eventType=click&startDate=2024-01-01
```

#### Conversion Tracking

**Track Conversion**
```http
POST /api/tracking/conversion
Content-Type: application/json

{
  "campaignId": "uuid-here",
  "userId": "user-456",
  "conversionType": "signup",
  "conversionValue": 49.99,
  "metadata": {
    "plan": "premium",
    "trial_period": "14_days"
  }
}
```

**Get Campaign Conversions**
```http
GET /api/tracking/campaigns/{campaignId}/conversions?conversionType=signup
```

#### Metrics & Analytics

**Get Campaign Metrics**
```http
GET /api/metrics/campaigns/{campaignId}
```

Response includes:
- Traffic metrics (impressions, clicks, unique visitors)
- Conversion metrics (signups, conversion rate)
- Financial metrics (CAC, ROAS, CPC, CPM)

**Calculate Metrics**
```http
POST /api/metrics/campaigns/{campaignId}/calculate
```

**Get Aggregated Metrics**
```http
GET /api/metrics/aggregated?source=google_ads&status=active
```

**Get Metrics Summary**
```http
GET /api/metrics/summary
```

### Response Format

Success Response:
```json
{
  "success": true,
  "data": { ... },
  "count": 10
}
```

Error Response:
```json
{
  "success": false,
  "error": "Error message here"
}
```

## Key Metrics Explained

### CAC (Customer Acquisition Cost)
```
CAC = Total Campaign Spend / Number of Conversions
```
Lower is better. Indicates how much you spend to acquire each customer.

### ROAS (Return on Ad Spend)
```
ROAS = Total Revenue / Total Ad Spend
```
Higher is better. A ROAS of 3.0 means you earn $3 for every $1 spent.

### Conversion Rate
```
Conversion Rate = (Signups / Clicks) × 100
```
Percentage of clicks that result in conversions.

## Database Schema

The system uses four main models:

1. **Campaign**: Marketing campaigns with budget and timing
2. **TrackingEvent**: User interactions and events
3. **Conversion**: Successful conversions (signups, purchases)
4. **CampaignMetrics**: Pre-calculated performance metrics

## Development

**Build the project:**
```bash
npm run build
```

**Run tests:**
```bash
npm test
```

**View database:**
```bash
npm run prisma:studio
```

## Project Structure

```
Marketing-tracking-hub/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── config/
│   │   ├── database.ts        # Prisma client setup
│   │   └── logger.ts          # Winston logger
│   ├── routes/
│   │   ├── campaign.routes.ts # Campaign endpoints
│   │   ├── tracking.routes.ts # Tracking endpoints
│   │   └── metrics.routes.ts  # Metrics endpoints
│   ├── services/
│   │   ├── campaign.service.ts  # Campaign business logic
│   │   ├── tracking.service.ts  # Tracking logic
│   │   └── metrics.service.ts   # Metrics calculations
│   └── server.ts              # Express app entry point
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## Usage Examples

### Tracking a Complete User Journey

1. **Track ad impression:**
```bash
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "campaign-uuid",
    "eventType": "impression",
    "sessionId": "sess-123",
    "utmSource": "google"
  }'
```

2. **Track click:**
```bash
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "campaign-uuid",
    "eventType": "click",
    "sessionId": "sess-123",
    "userId": "user-456"
  }'
```

3. **Track conversion:**
```bash
curl -X POST http://localhost:3000/api/tracking/conversion \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "campaign-uuid",
    "userId": "user-456",
    "conversionValue": 99.99
  }'
```

4. **View metrics:**
```bash
curl http://localhost:3000/api/metrics/campaigns/campaign-uuid
```

For more detailed examples, see [API_EXAMPLES.md](./API_EXAMPLES.md).

## Production Deployment

1. Set `NODE_ENV=production` in your environment
2. Use a production-grade PostgreSQL instance
3. Enable SSL for database connections
4. Implement rate limiting and authentication
5. Set up monitoring and alerting
6. Use a process manager like PM2

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT

## Support

For issues and questions, please open an issue on GitHub or contact the development team.
