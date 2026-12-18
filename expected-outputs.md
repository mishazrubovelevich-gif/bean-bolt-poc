# Expected outputs

All six sample messages arrive on Sunday 6 December 2026. Delivery days are Sunday to Thursday.

## Example (not a sample message)

Customer: Corner Café
Received: Sunday 2026-12-06 08:30
Message: "3 kg Guatemala for Monday"

Expected order:
```json
{ "customer": "Corner Café", "delivery_date": "2026-12-07",
  "items": [ { "sku": "GUA-ANT-1K", "quantity": 3 } ],
  "needs_clarification": false, "questions": [], "notes": "" }
```

Why this is correct: 3 kg = three 1 kg bags, which meets the 3-bag minimum. Received before 14:00, so Monday, the next delivery day, is allowed.

## Case 1: clean

Sample ID: S6
Customer: Green Desk
Received: Sunday 2026-12-06 16:30
Message: "the usual, as early as you can"

Expected order:
```json
{ "customer": "Green Desk", "delivery_date": "2026-12-08",
  "items": [ { "sku": "COL-HUI-1K", "quantity": 3 } ],
  "needs_clarification": false, "questions": [], "notes": "" }
```

Why this is correct: "The usual" is Green Desk's standing order, 3 × COL-HUI-1K, which meets the 3-bag minimum. The message came in at 16:30, after 14:00, so the earliest delivery is not Monday but the delivery day after it, Tuesday 8 December.

## Case 2: ambiguous

Sample ID: S5
Customer: Studio Brew
Received: Sunday 2026-12-06 13:15
Message: "We need 10 x 250g Yirgacheffe and 5 x 1kg Brazil, delivery Friday."

Expected order:
```json
{ "customer": "Studio Brew", "delivery_date": null,
  "items": [ { "sku": "ETH-YIR-250", "quantity": 10 }, { "sku": "BRA-CER-1K", "quantity": 5 } ],
  "needs_clarification": true,
  "questions": ["We don't deliver on Fridays. Would Thursday 10 December or Sunday 13 December work for you?"],
  "notes": "" }
```

Question to the customer: We don't deliver on Fridays. Would Thursday 10 December or Sunday 13 December work for you?

Why this is correct: Both items are in the catalog in the sizes asked for, but there are no Friday deliveries, so the date has to be confirmed with the customer instead of moved without asking.

## Case 3: out of catalog

Sample ID: S3
Customer: Nook Bakery
Received: Sunday 2026-12-06 11:40
Message: "Can we get 4 bags of the Kenyan you had last month + 3 espresso"

Expected order:
```json
{ "customer": "Nook Bakery", "delivery_date": null,
  "items": [],
  "needs_clarification": true,
  "questions": [
    "We don't have a Kenyan coffee at the moment. Would you like a different coffee instead, or just the espresso?",
    "For the 3 espresso, do you want 1 kg or 250 g bags?"
  ],
  "notes": "" }
```

Question to the customer: We don't have a Kenyan coffee at the moment. Would you like a different coffee instead, or just the espresso? And for the 3 espresso, do you want 1 kg or 250 g bags?

Why this is correct: There is no Kenyan in the catalog, so we ask instead of substituting another coffee, and House Espresso comes in 1 kg and 250 g, so the bag size has to be asked, not guessed.
