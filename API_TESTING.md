# API Testing Guide

## Base URL
```
http://localhost:3000/api
```

## Endpoints

### 1. Mapping Rules CRUD

#### GET all mapping rules
```bash
curl http://localhost:3000/api/mapping-rules
```

#### POST - Create new mapping rule
```bash
curl -X POST http://localhost:3000/api/mapping-rules \
  -H "Content-Type: application/json" \
  -d '{
    "account": "NEWACCT",
    "building": "Building-New",
    "poNumber": "PO-2024-100",
    "projectCategory": "New Category"
  }'
```

#### PUT - Update mapping rule
```bash
curl -X PUT http://localhost:3000/api/mapping-rules \
  -H "Content-Type: application/json" \
  -d '{
    "id": "rule-1",
    "poNumber": "PO-2024-999",
    "projectCategory": "Updated Category"
  }'
```

#### DELETE - Delete mapping rule
```bash
curl -X DELETE "http://localhost:3000/api/mapping-rules?id=rule-1"
```

---

### 2. Charges Upload & Matching

#### POST - Upload CSV file and auto-match
```bash
curl -X POST http://localhost:3000/api/charges/upload \
  -F "file=@sample-charges.csv"
```

Sample response:
```json
{
  "success": true,
  "data": {
    "batchId": "BATCH-20260416-1017AM",
    "charges": 8,
    "summary": {
      "total": 8,
      "matched": 7,
      "requiresReview": 1,
      "processingTimeMs": 45
    },
    "checklist": "... guided action list ..."
  }
}
```

---

### 3. Charges List & Delete

#### GET - List all batches
```bash
curl http://localhost:3000/api/charges
```

#### GET - Get specific batch
```bash
curl "http://localhost:3000/api/charges?batchId=BATCH-20260416-1017AM"
```

#### DELETE - Delete batch
```bash
curl -X DELETE "http://localhost:3000/api/charges?batchId=BATCH-20260416-1017AM"
```

---

### 4. Results & Export

#### GET - Get match results (JSON)
```bash
curl "http://localhost:3000/api/results?batchId=BATCH-20260416-1017AM&format=json"
```

#### GET - Export action checklist (TXT)
```bash
curl "http://localhost:3000/api/results?batchId=BATCH-20260416-1017AM&format=checklist" \
  -o checklist.txt
```

---

## Quick Test Workflow

1. **Start the app:**
   ```bash
   npm run dev
   ```

2. **Get default mapping rules:**
   ```bash
   curl http://localhost:3000/api/mapping-rules | jq
   ```

3. **Upload sample charges:**
   ```bash
   curl -X POST http://localhost:3000/api/charges/upload \
     -F "file=@public/sample-charges.csv" | jq
   ```
   (Save the returned `batchId`)

4. **Get results:**
   ```bash
   curl "http://localhost:3000/api/results?batchId=BATCH-..." | jq
   ```

5. **Export checklist:**
   ```bash
   curl "http://localhost:3000/api/results?batchId=BATCH-...&format=checklist"
   ```

---

## Expected Results with Sample Data

**Sample CSV:** 8 charges
- CHG-001, CHG-002: ACME account (exact matches)
- CHG-003, CHG-004: TECH account (exact matches)
- CHG-005, CHG-006: GLOB account (exact matches)
- CHG-007: Unknown account (no match, requires review)
- CHG-008: TEST account (exact match)

**Expected Output:**
- 7 matched (confidence: 1.0)
- 1 requires review (confidence: 0)
- Processing time: <500ms
