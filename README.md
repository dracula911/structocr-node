# StructOCR Node.js SDK

Official Node.js client for the [StructOCR API](https://structocr.com/developers?utm_source=npm&utm_medium=readme&utm_campaign=sdk).

Extract validated, structured JSON from 22 document & verification endpoints — spanning identity & KYC (US/Canadian front+back driver license verification, PDF417 barcodes, driver licenses, passports, travel visas, proof of address, national IDs, health insurance cards), general documents (multi-page PDF table/JSON extraction, Image to Excel), vehicles & insurance (VIN, VIN Pro vehicle decode, license plates, vehicle registrations including Saudi Istimara & UAE Mulkiya, auto insurance cards), finance (multi-page PDF invoices, receipts), and logistics (bills of lading, shipping containers, weighbridge tickets, ATM cassettes, boat HINs). One method call per document, zero template training, pay-as-you-go credits that never expire.

## Get a free API key

1. [Create an account](https://structocr.com/register?utm_source=npm&utm_medium=readme&utm_campaign=sdk). New accounts get **200 permanent free credits** (50 full driver license verifications or 100 two-credit document scans), with no credit card required.
2. Copy your key from **API Keys** in the dashboard.
3. Optionally test any endpoint on a sample document in the [Playground](https://structocr.com/dashboard/playground?utm_source=npm&utm_medium=readme&utm_campaign=sdk) before writing code.

After the free credits, packs start at **$5 for 500 credits** down to **$99 for 17,000 credits** (`$0.00582–$0.0100/credit`), with **$0 monthly subscription** and non-expiring credits. Failed requests, failed PDF pages, and unreadable HTTP 422 barcodes are automatically refunded.

| Tier | Credits | Cost / Scan (Pro – Mini) | Cost / 1,000 Scans (USD) | Covered Endpoints |
| --- | --- | --- | --- | --- |
| Standard | 1 | $0.0058 – $0.0100 | **$5.82 – $10.00** | Standard Receipt, VIN, Container (ISO 6346), License Plate, Marine HIN, ATM Cassette |
| Advanced | 2 | $0.0116 – $0.0200 | **$11.65 – $20.00** | PDF Extract (per page, Zero Retention), Image to Excel (Zero Retention), Passport, National ID, Driver License, PDF417 (Zero Retention), Health Card, Visa, Proof of Address, Vehicle Registration, Auto Insurance, Weighbridge, VIN Pro, Enhanced Receipt |
| Complex | 3 | $0.0175 – $0.0300 | **$17.47 – $30.00** | Multi-Page PDF Invoice (up to 5 pages), Bill of Lading |
| Verification | 4 | $0.0233 – $0.0400 | **$23.29 – $40.00** | US/Canada Driver License Front + Back PDF417 Verify (Zero Retention) |

See [full pricing & comparisons](https://structocr.com/pricing?utm_source=npm&utm_medium=readme&utm_campaign=sdk).

## Supported documents & endpoints

| Document / Workflow | Method | Credits | Zero Retention | Try it |
| --- | --- | --- | --- | --- |
| US/Canada driver license verify (front OCR + back PDF417) *(New)* | `verifyDriverLicense` | 4 | Yes | [Try it](https://structocr.com/solutions/driver-license-verification-api?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| PDF table & JSON extraction (up to 20 pages) *(New)* | `extractPdf` | 2 / page | Yes | [Try it](https://structocr.com/tools/pdf-table-extractor?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try) |
| Image to Excel table extraction *(New)* | `imageToExcel` | 2 / image | Yes | [Try it](https://structocr.com/tools/image-to-excel?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try) |
| US/Canada driver license PDF417 barcode | `scanDriverLicensePdf417` | 2 | Yes | [Try it](https://structocr.com/tools/driver-license-pdf417-scanner?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try) |
| Driver license (front) | `scanDriverLicense` | 2 | — | [Try it](https://structocr.com/products/driver-license-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Passport (MRZ + visual) | `scanPassport` | 2 | — | [Try it](https://structocr.com/products/passport-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| National ID card | `scanNationalId` | 2 | — | [Try it](https://structocr.com/products/national-id-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Health insurance card | `scanHealthCard` | 2 | Yes | [Try it](https://structocr.com/products/health-card-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Proof of Address | `scanProofOfAddress` | 2 | Yes | [Try it](https://structocr.com/products/proof-of-address-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Travel visa (MRV-A/B & eVisa) | `scanVisa` | 2 | Yes | [Try it](https://structocr.com/products/visa-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| VIN | `scanVin` | 1 | — | [Try it](https://structocr.com/products/vin-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| VIN Pro (VIN + vehicle details) | `scanVinPro` | 2 | — | |
| License plate | `scanLicensePlate` | 1 | — | [Try it](https://structocr.com/products/license-plate-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Vehicle registration (Istimara, Mulkiya, global) | `scanVehicleRegistration` | 2 | — | [Try it](https://structocr.com/products/vehicle-registration-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Auto insurance card | `scanAutoInsurance` | 2 | — | [Try it](https://structocr.com/products/auto-insurance-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Invoice (multi-page PDF up to 5 pages) | `scanInvoice` | 3 | — | [Try it](https://structocr.com/products/invoice-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Receipt | `scanReceipt` | 1 (2 enhanced) | — | [Try it](https://structocr.com/products/receipt-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Shipping container (ISO 6346) | `scanContainer` | 1 | — | [Try it](https://structocr.com/products/container-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Bill of Lading & freight | `scanBillOfLading` | 3 | — | [Try it](https://structocr.com/products/bill-of-lading-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| Weighbridge ticket | `scanWeighbridgeTicket` | 2 | — | [Try it](https://structocr.com/products/weighbridge-ticket-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |
| ATM cassette | `scanAtmCassette` | 1 | — | |
| HIN (boat hull number) | `scanHin` | 1 | — | [Try it](https://structocr.com/products/hin-ocr?utm_source=npm&utm_medium=readme&utm_campaign=sdk_try#live-demo) |

Only successful requests are charged. Failed pages on `extractPdf` / `imageToExcel` and unreadable back barcodes (`HTTP 422`) on `verifyDriverLicense` are automatically refunded.

## What's new in v1.11.0

- **`verifyDriverLicense(front, back, options?)`** (`POST /v1/driver-license-verify`, 4 credits, strict Zero Data Retention) — Single-call US & Canadian front OCR + back AAMVA PDF417 cross-check, Document Discriminator (`DD` vs. `DCF`), expiry, and `18+`/`21+`/`minAge` verification. Back barcode decodes first; unreadable barcodes return HTTP 422 with `failed_side`/`capture_issue` and auto-refund all 4 credits. Card-level consistency check only (does not query DMV registries).
- **`extractPdf(file, options?)`** (`POST /v1/pdf-extract`, 2 credits/succeeded page, strict Zero Data Retention) — Native `multipart/form-data` upload up to 10 MB / 20 pages with multi-page table stitching and optional custom schema extraction.
- **`imageToExcel(file, options?)`** (`POST /v1/image-to-excel`, 2 credits/image, strict Zero Data Retention) — Converts table photos and scanned sheets into deterministic `headers[]` and `rows[][]` arrays.
- **Native Apple HEIC/HEIF support** — Local format detection now accepts iPhone `HEIC`/`HEIF` images for `verifyDriverLicense`, `scanDriverLicensePdf417`, and standard image endpoints (while still rejecting unsupported formats such as AVIF before sending).

## Install

```bash
npm install structocr
```

Node.js 18+ is required. Full TypeScript declarations (`index.d.ts`) are included.

## Quick start

```bash
export STRUCTOCR_API_KEY="YOUR_API_KEY"
```

### Verify US/Canadian driver license (Front OCR + Back PDF417)

```js
const StructOCR = require('structocr');

const client = new StructOCR();

try {
  const result = await client.verifyDriverLicense(
    './license-front.jpg',
    './license-back.heic',
    { minAge: 21 }
  );
  const v = result.data.verification;
  console.log(v.overall_status, 'DD/DCF:', v.dd_dcf_match, '21+:', v.meets_min_age);
} catch (error) {
  if (error instanceof StructOCR.StructOCRError && error.status === 422) {
    // Unreadable back barcode short-circuits with full 4-credit refund
    console.log('Retake:', error.details?.failed_side, error.details?.capture_issue);
  } else {
    throw error;
  }
}
```

### Extract tables from a multi-page PDF or photo

```js
const StructOCR = require('structocr');

const client = new StructOCR();

const pdfRes = await client.extractPdf('./statement.pdf', { mode: 'tables', pages: '1-5' });
for (const table of pdfRes.document.tables) {
  console.log(table.headers, table.rows.length);
}

const imgRes = await client.imageToExcel('./price-sheet.jpg');
console.log(imgRes.document.tables[0].rows);
```

### Scan a passport (or pass an in-memory Buffer)

```js
const StructOCR = require('structocr');

const client = new StructOCR();
const result = await client.scanPassport('./passport.jpg');

if (result.success) {
  console.log(result.data.passport_number);
  console.log(result.data.given_names, result.data.surname);
}
```

Express and other server frameworks can pass an uploaded `Buffer` without writing a temporary file:

```js
const result = await client.scanPassport(req.file.buffer);
```

## Methods

```text
verifyDriverLicense(front, back, options?)
extractPdf(file, options?)
imageToExcel(file, options?)
scanPassport(file)
scanNationalId(file)
scanDriverLicense(file)
scanDriverLicensePdf417(file)
scanHealthCard(file)
scanProofOfAddress(file)
scanVisa(file)
scanVin(file)
scanVinPro(file)
scanLicensePlate(file)
scanVehicleRegistration(file)
scanAutoInsurance(file)
scanInvoice(file)
scanReceipt(file, options?)
scanContainer(file)
scanBillOfLading(file)
scanWeighbridgeTicket(file)
scanAtmCassette(file)
scanHin(file)
getAccountBalance()
```

- Single-document `scan*` methods accept a local path, `Buffer`, or `Uint8Array` up to 4.5 MB (JPG, PNG, WebP, HEIC, and PDF; `scanDriverLicensePdf417` and `verifyDriverLicense` accept JPG, PNG, WebP, and HEIC).
- `extractPdf` and `imageToExcel` send `multipart/form-data` up to 10 MB (PDF, JPG, PNG, and WebP).

## Machine-Readable Specs & Automation

- **OpenAPI 3.1 Spec**: [`https://structocr.com/openapi.json`](https://structocr.com/openapi.json)
- **LLM Documentation Index**: [`https://structocr.com/llms.txt`](https://structocr.com/llms.txt) · [`https://structocr.com/llms-full.txt`](https://structocr.com/llms-full.txt)
- **n8n Workflow Guides**: [Driver License Verification](https://structocr.com/blog/platforms/n8n-driver-license-verification) · [Image to Excel](https://structocr.com/blog/platforms/n8n-image-to-excel-ocr) · [Saudi Istimara](https://structocr.com/blog/platforms/n8n-saudi-istimara-ocr)
- **API Reference**: [`https://structocr.com/developers`](https://structocr.com/developers?utm_source=npm&utm_medium=readme&utm_campaign=sdk)

## Configuration

```js
const client = new StructOCR(
  'YOUR_API_KEY',
  'https://api.structocr.com/v1',
  60000,
);
```

## Errors

API, network, and client failures are exposed as `StructOCR.StructOCRError`. Existing `catch (error)` code continues to work because it extends the standard `Error` class.

```js
try {
  await client.scanPassport('./passport.jpg');
} catch (error) {
  if (error instanceof StructOCR.StructOCRError) {
    console.error(error.status, error.code, error.retryable);
  }
}
```

`retryable` is advisory only. The SDK does not automatically retry OCR requests because doing so without an idempotency key could charge a request twice.

## License

MIT
