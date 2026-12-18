# Bean & Bolt order intake POC

## Customer
Bean & Bolt Roasters is a specialty coffee roaster that sells beans wholesale to about 40 cafés, bakeries and offices. The user is Dana (operations), who today re-types about 35 free-text WhatsApp and email orders a day into the orders spreadsheet, about 2 hours every morning, with about 1 in 12 wrong.

## What this app does
Takes a customer name and an order message as written, and returns a structured order for Dana to check and approve, or the questions to send back when the message is not enough.

Out of scope: payments, invoices, stock levels, sending anything to customers.

## Data
- Catalog: catalog.json (8 products, price per bag in ILS)

| SKU | Name | Bag |
|---|---|---|
| ETH-YIR-1K | Ethiopia Yirgacheffe | 1 kg |
| ETH-YIR-250 | Ethiopia Yirgacheffe | 250 g |
| COL-HUI-1K | Colombia Huila | 1 kg |
| GUA-ANT-1K | Guatemala Antigua | 1 kg |
| BRA-CER-1K | Brazil Cerrado | 1 kg |
| HOUSE-ESP-1K | House Espresso blend | 1 kg |
| HOUSE-ESP-250 | House Espresso blend | 250 g |
| DECAF-COL-1K | Decaf Colombia | 1 kg |

- Catalog table in Postgres (Supabase), created by db/schema.sql and served at GET /api/catalog:

```sql
create table catalog (
  sku   text primary key,
  name  text not null,
  roast text not null,
  bag   text not null,
  price integer not null check (price > 0)  -- per bag, ILS
);
```

- Sample messages: sample-orders.json (6 messages, all received Sunday 6 December 2026)
- Standing orders: Office Hub = 4 × ETH-YIR-1K, 2 × HOUSE-ESP-1K. Green Desk = 3 × COL-HUI-1K.
- Order format:

```json
{ "customer": "Harbor Books Café", "delivery_date": "2026-12-09",
  "items": [ { "sku": "GUA-ANT-1K", "quantity": 2 }, { "sku": "BRA-CER-1K", "quantity": 2 } ],
  "needs_clarification": false, "questions": [], "notes": "" }
```
If anything is missing or unclear: needs_clarification is true, questions lists what to ask, delivery_date is null if the date is the open point.

## Rules (always apply, no judgment needed)
1. Items only from the catalog, by SKU.
2. Quantities are whole bags. "N kg" of a coffee sold only in 1 kg = N × the 1 kg SKU.
3. Minimum order is 3 bags in total.
4. Deliveries Sunday to Thursday. Never Friday or Saturday.
5. Received before 14:00: earliest delivery is the next delivery day. At 14:00 or later: the delivery day after that.
6. "The usual" = the customer's standing order.

## Judgment (ask, never guess)
7. Bag size not stated and the coffee comes in two sizes (Yirgacheffe, House Espresso): ask.
8. Item not in the catalog (for example "Kenyan"): do not substitute, ask.
9. Requested day is Friday, Saturday or earlier than the earliest allowed day: ask, offering the nearest allowed days.

## Examples
- S6 Green Desk, 16:30, "the usual, as early as you can" → 3 × COL-HUI-1K, delivery 2026-12-08.
- S5 Studio Brew, "delivery Friday" → items filled, delivery_date null, ask Thursday 10 or Sunday 13 December.
- S3 Nook Bakery, "the Kenyan ... + 3 espresso" → items empty, ask about Kenyan and espresso bag size.
Full cases: expected-outputs.md.

## Build rules
- Page: plain HTML, CSS and JavaScript. No frameworks, no build step.
- Web service: server.js (Node, Express, pg). Start with npm start.
- The database connection string lives only in the DATABASE_URL environment variable. Never put it, or any API key, in the code or the repo.

## Not defined in the brief
- What goes in notes (leave "").
- Delivery date when the customer names none.
