# API Usage Examples

Complete examples for using the Marketing Campaign Tracking Hub API.

## Table of Contents

1. [Campaign Management](#campaign-management)
2. [Event Tracking](#event-tracking)
3. [Conversion Tracking](#conversion-tracking)
4. [Metrics & Analytics](#metrics--analytics)
5. [Complete User Journey](#complete-user-journey)
6. [Multi-Channel Tracking](#multi-channel-tracking)

## Campaign Management

### Create a Google Ads Campaign

```bash
curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Google Search - Product Launch",
    "description": "Q4 product launch campaign targeting high-intent keywords",
    "source": "google_ads",
    "medium": "cpc",
    "startDate": "2024-10-01T00:00:00Z",
    "endDate": "2024-12-31T23:59:59Z",
    "budget": 25000.00,
    "status": "active"
  }'
```

### Create a Facebook Ads Campaign

```bash
curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Facebook - Brand Awareness",
    "description": "Reach campaign targeting lookalike audiences",
    "source": "facebook",
    "medium": "social",
    "startDate": "2024-09-01T00:00:00Z",
    "budget": 15000.00,
    "status": "active"
  }'
```

### List All Active Campaigns

```bash
curl http://localhost:3000/api/campaigns?status=active
```

### Get Campaign Details

```bash
curl http://localhost:3000/api/campaigns/550e8400-e29b-41d4-a716-446655440000
```

### Update Campaign Budget

```bash
curl -X PUT http://localhost:3000/api/campaigns/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "budget": 30000.00
  }'
```

### Pause a Campaign

```bash
curl -X PUT http://localhost:3000/api/campaigns/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "paused"
  }'
```

## Event Tracking

### Track Ad Impression

```bash
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "eventType": "impression",
    "sessionId": "sess_abc123xyz",
    "utmSource": "google",
    "utmMedium": "cpc",
    "utmCampaign": "product_launch",
    "metadata": {
      "placement": "search_network",
      "device": "desktop"
    }
  }'
```

### Track Ad Click

```bash
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "eventType": "click",
    "sessionId": "sess_abc123xyz",
    "userId": "user_john_doe_123",
    "utmSource": "google",
    "utmMedium": "cpc",
    "utmCampaign": "product_launch",
    "utmTerm": "best+productivity+software",
    "utmContent": "text_ad_variant_a",
    "metadata": {
      "landing_page": "/pricing",
      "device": "desktop",
      "browser": "chrome"
    }
  }'
```

### Track Page View

```bash
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "eventType": "page_view",
    "sessionId": "sess_abc123xyz",
    "userId": "user_john_doe_123",
    "metadata": {
      "page": "/features",
      "time_on_page": 45
    }
  }'
```

### Track Signup Initiated

```bash
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "eventType": "signup_initiated",
    "sessionId": "sess_abc123xyz",
    "userId": "user_john_doe_123",
    "metadata": {
      "form_step": "email_entered"
    }
  }'
```

### Get Campaign Events

```bash
# Get all clicks for a campaign
curl "http://localhost:3000/api/tracking/campaigns/550e8400-e29b-41d4-a716-446655440000/events?eventType=click"

# Get events for a specific user
curl "http://localhost:3000/api/tracking/campaigns/550e8400-e29b-41d4-a716-446655440000/events?userId=user_john_doe_123"

# Get events within date range
curl "http://localhost:3000/api/tracking/campaigns/550e8400-e29b-41d4-a716-446655440000/events?startDate=2024-10-01&endDate=2024-10-31"
```

## Conversion Tracking

### Track Signup Conversion

```bash
curl -X POST http://localhost:3000/api/tracking/conversion \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "user_john_doe_123",
    "conversionType": "signup",
    "conversionValue": 0,
    "metadata": {
      "plan": "free_trial",
      "trial_duration": 14
    }
  }'
```

### Track Purchase Conversion

```bash
curl -X POST http://localhost:3000/api/tracking/conversion \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "user_jane_smith_456",
    "conversionType": "purchase",
    "conversionValue": 299.99,
    "metadata": {
      "plan": "annual_pro",
      "payment_method": "credit_card",
      "order_id": "ORD-2024-12345"
    }
  }'
```

### Track Multi-Touch Conversion

```bash
curl -X POST http://localhost:3000/api/tracking/conversion \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "user_mary_johnson_789",
    "conversionType": "signup",
    "firstTouchCampaignId": "220e8400-e29b-41d4-a716-446655440111",
    "touchpoints": 5,
    "conversionValue": 99.99,
    "metadata": {
      "attribution_model": "last_touch",
      "journey_days": 7
    }
  }'
```

### Get Campaign Conversions

```bash
# Get all conversions for a campaign
curl http://localhost:3000/api/tracking/campaigns/550e8400-e29b-41d4-a716-446655440000/conversions

# Get only signup conversions
curl "http://localhost:3000/api/tracking/campaigns/550e8400-e29b-41d4-a716-446655440000/conversions?conversionType=signup"

# Get conversions within date range
curl "http://localhost:3000/api/tracking/campaigns/550e8400-e29b-41d4-a716-446655440000/conversions?startDate=2024-10-01&endDate=2024-10-31"
```

## Metrics & Analytics

### Get Campaign Metrics (CAC, ROAS, Conversion Rate)

```bash
curl http://localhost:3000/api/metrics/campaigns/550e8400-e29b-41d4-a716-446655440000
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": "metric-uuid",
    "campaignId": "550e8400-e29b-41d4-a716-446655440000",
    "impressions": 50000,
    "clicks": 2500,
    "uniqueVisitors": 2100,
    "signups": 150,
    "conversions": 150,
    "conversionRate": 6.0,
    "totalSpend": 25000.00,
    "totalRevenue": 45000.00,
    "cac": 166.67,
    "roas": 1.8,
    "cpc": 10.0,
    "cpm": 500.0,
    "lastCalculated": "2024-10-15T14:30:00Z",
    "campaign": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Google Search - Product Launch",
      "source": "google_ads",
      "medium": "cpc",
      "status": "active"
    }
  }
}
```

### Recalculate Campaign Metrics

```bash
curl -X POST http://localhost:3000/api/metrics/campaigns/550e8400-e29b-41d4-a716-446655440000/calculate
```

### Get Aggregated Metrics (All Campaigns)

```bash
curl http://localhost:3000/api/metrics/aggregated
```

### Get Aggregated Metrics with Filters

```bash
# By source
curl "http://localhost:3000/api/metrics/aggregated?source=google_ads"

# By status
curl "http://localhost:3000/api/metrics/aggregated?status=active"

# By date range
curl "http://localhost:3000/api/metrics/aggregated?startDate=2024-10-01&endDate=2024-10-31"

# Combined filters
curl "http://localhost:3000/api/metrics/aggregated?source=facebook&status=active&startDate=2024-10-01"
```

### Get Overall Metrics Summary

```bash
curl http://localhost:3000/api/metrics/summary
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "totalCampaigns": 10,
    "totalSpend": 150000.00,
    "totalRevenue": 285000.00,
    "totalSignups": 1250,
    "totalConversions": 1250,
    "averageCAC": 120.00,
    "averageROAS": 1.9,
    "overallConversionRate": 5.5
  }
}
```

## Complete User Journey

This example shows tracking a complete user journey from impression to conversion:

```bash
CAMPAIGN_ID="550e8400-e29b-41d4-a716-446655440000"
SESSION_ID="sess_complete_journey_001"
USER_ID="user_complete_001"

# 1. Track impression
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$CAMPAIGN_ID\",
    \"eventType\": \"impression\",
    \"sessionId\": \"$SESSION_ID\",
    \"utmSource\": \"google\",
    \"utmMedium\": \"cpc\"
  }"

# 2. Track click
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$CAMPAIGN_ID\",
    \"eventType\": \"click\",
    \"sessionId\": \"$SESSION_ID\",
    \"userId\": \"$USER_ID\",
    \"utmSource\": \"google\",
    \"utmMedium\": \"cpc\"
  }"

# 3. Track landing page view
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$CAMPAIGN_ID\",
    \"eventType\": \"page_view\",
    \"sessionId\": \"$SESSION_ID\",
    \"userId\": \"$USER_ID\",
    \"metadata\": {\"page\": \"/pricing\"}
  }"

# 4. Track signup initiated
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$CAMPAIGN_ID\",
    \"eventType\": \"signup_initiated\",
    \"sessionId\": \"$SESSION_ID\",
    \"userId\": \"$USER_ID\"
  }"

# 5. Track conversion
curl -X POST http://localhost:3000/api/tracking/conversion \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$CAMPAIGN_ID\",
    \"userId\": \"$USER_ID\",
    \"conversionType\": \"signup\",
    \"conversionValue\": 99.99
  }"

# 6. View updated metrics
curl "http://localhost:3000/api/metrics/campaigns/$CAMPAIGN_ID"
```

## Multi-Channel Tracking

Example of tracking campaigns across multiple marketing channels:

```bash
# Create Google Ads campaign
GOOGLE_CAMPAIGN=$(curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Google Ads Campaign",
    "source": "google_ads",
    "medium": "cpc",
    "startDate": "2024-10-01T00:00:00Z",
    "budget": 10000.00
  }' | jq -r '.data.id')

# Create Facebook campaign
FB_CAMPAIGN=$(curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Facebook Campaign",
    "source": "facebook",
    "medium": "social",
    "startDate": "2024-10-01T00:00:00Z",
    "budget": 5000.00
  }' | jq -r '.data.id')

# Track event on Google campaign
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$GOOGLE_CAMPAIGN\",
    \"eventType\": \"click\",
    \"sessionId\": \"sess_001\",
    \"userId\": \"user_001\"
  }"

# Track event on Facebook campaign
curl -X POST http://localhost:3000/api/tracking/event \
  -H "Content-Type: application/json" \
  -d "{
    \"campaignId\": \"$FB_CAMPAIGN\",
    \"eventType\": \"click\",
    \"sessionId\": \"sess_002\",
    \"userId\": \"user_002\"
  }"

# Compare performance
echo "Google Ads Performance:"
curl "http://localhost:3000/api/metrics/campaigns/$GOOGLE_CAMPAIGN"

echo "\nFacebook Performance:"
curl "http://localhost:3000/api/metrics/campaigns/$FB_CAMPAIGN"

# View aggregated metrics
curl http://localhost:3000/api/metrics/aggregated
```

## JavaScript/TypeScript Integration

Example of using the API in a web application:

```typescript
// Track page view with UTM parameters
async function trackPageView() {
  const urlParams = new URLSearchParams(window.location.search);

  await fetch('http://localhost:3000/api/tracking/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      campaignId: urlParams.get('campaignId'),
      eventType: 'page_view',
      sessionId: getSessionId(),
      userId: getUserId(),
      utmSource: urlParams.get('utm_source'),
      utmMedium: urlParams.get('utm_medium'),
      utmCampaign: urlParams.get('utm_campaign'),
      metadata: {
        page: window.location.pathname,
        referrer: document.referrer
      }
    })
  });
}

// Track conversion on signup
async function trackSignup(userId: string, campaignId: string) {
  await fetch('http://localhost:3000/api/tracking/conversion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      campaignId,
      userId,
      conversionType: 'signup',
      conversionValue: 0
    })
  });
}
```

## Python Integration

Example of using the API with Python:

```python
import requests
import json

BASE_URL = "http://localhost:3000/api"

# Create campaign
def create_campaign():
    response = requests.post(
        f"{BASE_URL}/campaigns",
        json={
            "name": "Python API Campaign",
            "source": "linkedin",
            "medium": "social",
            "startDate": "2024-10-01T00:00:00Z",
            "budget": 8000.00
        }
    )
    return response.json()['data']['id']

# Track event
def track_event(campaign_id, event_type, user_id=None):
    requests.post(
        f"{BASE_URL}/tracking/event",
        json={
            "campaignId": campaign_id,
            "eventType": event_type,
            "sessionId": "python_session_123",
            "userId": user_id
        }
    )

# Get metrics
def get_metrics(campaign_id):
    response = requests.get(f"{BASE_URL}/metrics/campaigns/{campaign_id}")
    return response.json()['data']

# Usage
campaign_id = create_campaign()
track_event(campaign_id, "click", "user_python_001")
metrics = get_metrics(campaign_id)
print(f"CAC: ${metrics['cac']}, ROAS: {metrics['roas']}")
```
