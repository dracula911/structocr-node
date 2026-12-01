const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const StructOCR = require('./index');
const { version } = require('./package.json');

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x01]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01]);
const PDF = Buffer.from('%PDF-1.7\ntest');
const HEIC = Buffer.from('\x00\x00\x00\x18ftypheic\x00\x00\x00\x00mif1heic', 'latin1');
const HEIF = Buffer.from('\x00\x00\x00\x14ftypmif1\x00\x00\x00\x00mif1', 'latin1');
const AVIF = Buffer.from('\x00\x00\x00\x18ftypavif\x00\x00\x00\x00mif1avif', 'latin1');

function makeClient() {
    return new StructOCR('test-key', 'https://example.test/v1');
}

test('uses the package version in the User-Agent', () => {
    const client = makeClient();
    assert.equal(client.client.defaults.headers['User-Agent'], `StructOCR-Node/${version}`);
});

test('encodes a local file as Base64 JSON', async (t) => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'structocr-node-'));
    const filePath = path.join(directory, 'passport.jpg');
    fs.writeFileSync(filePath, JPEG);
    t.after(() => fs.rmSync(directory, { recursive: true }));

    const client = makeClient();
    let request;
    client.client.post = async (url, payload) => {
        request = { url, payload };
        return { data: { success: true } };
    };

    const result = await client.scanPassport(filePath);

    assert.deepEqual(result, { success: true });
    assert.equal(request.url, '/passport');
    assert.equal(request.payload.img, JPEG.toString('base64'));
});

test('accepts Buffer and PDF while still sending Base64 JSON', async () => {
    const client = makeClient();
    let payload;
    client.client.post = async (_url, body) => {
        payload = body;
        return { data: { success: true } };
    };

    await client.scanInvoice(PDF);

    assert.deepEqual(Buffer.from(payload.img, 'base64'), PDF);
});

test('supports native HEIC/HEIF and rejects AVIF', async () => {
    assert.equal(StructOCR._detectMime(HEIC), 'image/heic');
    assert.equal(StructOCR._detectMime(HEIF), 'image/heif');
    assert.equal(StructOCR._detectMime(AVIF), null);

    const client = makeClient();
    let payload;
    client.client.post = async (_url, body) => {
        payload = body;
        return { data: { success: true } };
    };

    await client.scanDriverLicensePdf417(HEIC);
    assert.deepEqual(Buffer.from(payload.img, 'base64'), HEIC);

    await assert.rejects(client.scanDriverLicensePdf417(AVIF), /Unsupported file format/);
});

test('rejects unsupported decoded formats', async () => {
    const client = makeClient();
    await assert.rejects(client.scanPassport(Buffer.from('plain text')), /Unsupported file format/);
});

test('rejects files larger than decoded 4.5MB', async () => {
    const client = makeClient();
    const oversized = Buffer.concat([JPEG, Buffer.alloc(Math.floor(4.5 * 1024 * 1024))]);
    await assert.rejects(client.scanPassport(oversized), /4\.5MB/);
});

test('maps the new OCR methods to their API routes', async () => {
    const client = makeClient();
    const endpoints = [];
    client._postImage = async (endpoint) => {
        endpoints.push(endpoint);
        return { success: true };
    };

    await client.scanVehicleRegistration(JPEG);
    await client.scanAtmCassette(JPEG);
    await client.scanWeighbridgeTicket(JPEG);
    await client.scanDriverLicensePdf417(JPEG);
    await client.scanHealthCard(PDF);
    await client.scanProofOfAddress(PDF);
    await client.scanVisa(PDF);
    await client.scanVinPro(JPEG);
    await client.scanAutoInsurance(PDF);
    await client.scanBillOfLading(PDF);

    assert.deepEqual(endpoints, [
        'vehicle-registration',
        'atm-cassette',
        'weighbridge-ticket',
        'driver-license-pdf417',
        'health-card',
        'proof-of-address',
        'visa',
        'vin-pro',
        'auto-insurance',
        'bill-of-lading'
    ]);
});

test('verifyDriverLicense sends front, back, and optional min_age', async () => {
    const client = makeClient();
    let req;
    client.client.post = async (url, body) => {
        req = { url, body };
        return { data: { success: true, data: { verification: { overall_status: 'verified_match' } } } };
    };

    const result = await client.verifyDriverLicense(JPEG, HEIC, { minAge: 21 });
    assert.equal(result.success, true);
    assert.equal(req.url, '/driver-license-verify');
    assert.equal(req.body.front, JPEG.toString('base64'));
    assert.equal(req.body.back, HEIC.toString('base64'));
    assert.equal(req.body.min_age, 21);

    await client.verifyDriverLicense(JPEG, PNG);
    assert.equal('min_age' in req.body, false);
});

test('verifyDriverLicense validates minAge and rejects PDFs before request', async () => {
    const client = makeClient();
    client.client.post = async () => assert.fail('request should not be sent');

    for (const badAge of [0, 121, 21.5, '21']) {
        await assert.rejects(
            client.verifyDriverLicense(JPEG, PNG, { minAge: badAge }),
            error => error instanceof StructOCR.StructOCRError && error.code === 'INVALID_OPTIONS'
        );
    }
    await assert.rejects(client.verifyDriverLicense(PDF, JPEG), /JPG, PNG, WebP, and HEIC/);
    await assert.rejects(client.verifyDriverLicense(JPEG, PDF), /JPG, PNG, WebP, and HEIC/);
});

test('verifyDriverLicense exposes 422 failed_side and capture_issue details', async () => {
    const client = makeClient();
    client.client.post = async () => {
        const error = new Error('422');
        error.response = {
            status: 422,
            data: {
                success: false,
                error: 'PDF417_NOT_DECODED',
                message: 'Barcode out of focus.',
                failed_side: 'back',
                capture_issue: 'out_of_focus'
            }
        };
        throw error;
    };

    await assert.rejects(client.verifyDriverLicense(JPEG, HEIC), error => {
        assert.ok(error instanceof StructOCR.StructOCRError);
        assert.equal(error.status, 422);
        assert.equal(error.code, 'PDF417_NOT_DECODED');
        assert.equal(error.retryable, false);
        assert.equal(error.details.failed_side, 'back');
        assert.equal(error.details.capture_issue, 'out_of_focus');
        return true;
    });
});

test('extractPdf and imageToExcel send multipart FormData with options', async () => {
    const client = makeClient();
    const calls = [];
    client.client.post = async (url, body, config) => {
        calls.push({ url, body, config });
        return { data: { success: true, document: { tables: [] } } };
    };

    await client.extractPdf(PDF, {
        mode: 'json',
        pages: '1-3',
        schema: { invoice_number: 'string' },
        stitchTables: false
    });
    assert.equal(calls[0].url, '/pdf-extract');
    assert.ok(calls[0].body instanceof FormData);
    assert.equal(calls[0].config.headers['Content-Type'], undefined);
    assert.equal(calls[0].body.get('mode'), 'json');
    assert.equal(calls[0].body.get('pages'), '1-3');
    assert.deepEqual(JSON.parse(calls[0].body.get('schema')), { invoice_number: 'string' });
    assert.equal(calls[0].body.get('stitch_tables'), 'false');
    assert.ok(calls[0].body.get('file') instanceof Blob);

    await client.imageToExcel(JPEG);
    assert.equal(calls[1].url, '/image-to-excel');
    assert.equal(calls[1].body.get('mode'), 'tables');
});

test('extractPdf validates mode, format, and 10MB limit', async () => {
    const client = makeClient();
    client.client.post = async () => assert.fail('request should not be sent');

    await assert.rejects(
        client.extractPdf(PDF, { mode: 'markdown' }),
        error => error instanceof StructOCR.StructOCRError && error.code === 'INVALID_OPTIONS'
    );
    await assert.rejects(client.extractPdf(HEIC), /PDF, JPG, PNG, and WebP/);
    const oversized = Buffer.concat([PDF, Buffer.alloc(10 * 1024 * 1024)]);
    await assert.rejects(client.extractPdf(oversized), /10MB/);
});

test('accepts PDF input for newly added document endpoints', async () => {
    const client = makeClient();
    const calls = [];
    client.client.post = async (url, body) => {
        calls.push({ url, decoded: Buffer.from(body.img, 'base64') });
        return { data: { success: true } };
    };

    await client.scanProofOfAddress(PDF);
    await client.scanVisa(PDF);
    await client.scanBillOfLading(PDF);
    await client.scanHealthCard(PDF);
    await client.scanAutoInsurance(PDF);

    assert.deepEqual(
        calls.map(c => c.url),
        ['/proof-of-address', '/visa', '/bill-of-lading', '/health-card', '/auto-insurance']
    );
    for (const call of calls) {
        assert.deepEqual(call.decoded, PDF);
    }
});

test('uses the Receipt v2 default and only sends enhanced accuracy', async () => {
    const client = makeClient();
    const requests = [];
    client.client.post = async (url, body, config) => {
        requests.push({ url, body, config });
        return { data: { success: true } };
    };

    await client.scanReceipt(JPEG);
    await client.scanReceipt(JPEG, { accuracy: 'enhanced' });
    await client.scanReceipt(JPEG, { responseVersion: 2 });

    assert.equal(requests[0].url, '/receipt');
    assert.equal(requests[0].config, undefined);
    assert.deepEqual(requests[1].config.params, { accuracy: 'enhanced' });
    assert.deepEqual(requests[2].config.params, { response_version: 2 });
});

test('rejects invalid receipt options before making a request', async () => {
    const client = makeClient();
    client.client.post = async () => assert.fail('request should not be sent');

    await assert.rejects(
        client.scanReceipt(JPEG, { responseVersion: 1 }),
        error => error instanceof StructOCR.StructOCRError && error.code === 'INVALID_OPTIONS'
    );
});

test('rejects PDF input for the image-only PDF417 endpoint', async () => {
    const client = makeClient();
    client.client.post = async () => assert.fail('request should not be sent');
    await assert.rejects(client.scanDriverLicensePdf417(PDF), /JPG, PNG, WebP, and HEIC/);
});

test('exposes structured API errors without enabling automatic retries', async () => {
    const client = makeClient();
    client.client.post = async () => {
        const error = new Error('request failed');
        error.response = {
            status: 503,
            data: { success: false, code: 'SYSTEM_BUSY', message: 'Please try again later.' }
        };
        throw error;
    };

    await assert.rejects(client.scanPassport(JPEG), error => {
        assert.ok(error instanceof StructOCR.StructOCRError);
        assert.equal(error.status, 503);
        assert.equal(error.code, 'SYSTEM_BUSY');
        assert.equal(error.retryable, true);
        assert.deepEqual(error.details, {
            success: false,
            code: 'SYSTEM_BUSY',
            message: 'Please try again later.'
        });
        return true;
    });
});

test('gets account balance without a request body', async () => {
    const client = makeClient();
    let requestedUrl;
    client.client.get = async (url) => {
        requestedUrl = url;
        return { data: { account: { credits_remaining: 200 } } };
    };

    const result = await client.getAccountBalance();

    assert.equal(requestedUrl, '/account/balance');
    assert.equal(result.account.credits_remaining, 200);
});
