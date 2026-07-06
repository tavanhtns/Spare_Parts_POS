import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import type { APIGatewayProxyEvent } from 'aws-lambda';

// Import handlers
import { handler as listCustomers }   from './handlers/customers/list';
import { handler as createCustomer }  from './handlers/customers/create';
import { handler as updateCustomer }  from './handlers/customers/update';
import { handler as listProducts }    from './handlers/products/list';
import { handler as createProduct }   from './handlers/products/create';
import { handler as getProduct }      from './handlers/products/get';
import { handler as updateProduct }   from './handlers/products/update';
import { handler as deleteProduct }   from './handlers/products/delete';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT ?? 3001;

// Dev auth — hardcoded tenantId=01 (no Cognito needed locally)
const DEV_CLAIMS = {
  sub: 'dev-user-01',
  'custom:tenantId': '01',
  'custom:role': 'OWNER',
  email: 'dev@systory.info',
};

function makeEvent(req: express.Request, pathParams: Record<string, string> = {}): APIGatewayProxyEvent {
  return {
    httpMethod: req.method,
    path: req.path,
    pathParameters: pathParams,
    queryStringParameters: (req.query as Record<string, string>) ?? null,
    multiValueQueryStringParameters: null,
    headers: req.headers as Record<string, string>,
    multiValueHeaders: {},
    body: req.body ? JSON.stringify(req.body) : null,
    isBase64Encoded: false,
    stageVariables: null,
    resource: '',
    requestContext: {
      authorizer: { claims: DEV_CLAIMS },
      accountId: '', apiId: '', httpMethod: req.method,
      identity: { accessKey: null, accountId: null, apiKey: null, apiKeyId: null, caller: null, clientCert: null, cognitoAuthenticationProvider: null, cognitoAuthenticationType: null, cognitoIdentityId: null, cognitoIdentityPoolId: null, principalOrgId: null, sourceIp: '', user: null, userAgent: null, userArn: null },
      path: req.path, protocol: 'HTTP/1.1', requestId: '', requestTimeEpoch: 0,
      resourceId: '', resourcePath: '', stage: 'dev',
    },
  } as unknown as APIGatewayProxyEvent;
}

async function handle(
  req: express.Request,
  res: express.Response,
  lambdaFn: typeof listCustomers,
  pathParams: Record<string, string> = {}
) {
  const result = await lambdaFn(makeEvent(req, pathParams), {} as any, () => {});
  if (!result) { res.status(500).json({ ok: false, error: 'No response' }); return; }
  res.status(result.statusCode).set(result.headers as Record<string, string>).send(result.body);
}

// ── Customers ──────────────────────────────────────────
app.get('/api/v1/customers',            (req, res) => handle(req, res, listCustomers));
app.post('/api/v1/customers',           (req, res) => handle(req, res, createCustomer));
app.put('/api/v1/customers/:id',        (req, res) => handle(req, res, updateCustomer, { id: req.params.id }));

// ── Products ───────────────────────────────────────────
app.get('/api/v1/products',        (req, res) => handle(req, res, listProducts));
app.post('/api/v1/products',       (req, res) => handle(req, res, createProduct));
app.get('/api/v1/products/:sku',   (req, res) => handle(req, res, getProduct,    { sku: req.params.sku }));
app.put('/api/v1/products/:sku',   (req, res) => handle(req, res, updateProduct, { sku: req.params.sku }));
app.delete('/api/v1/products/:sku',(req, res) => handle(req, res, deleteProduct, { sku: req.params.sku }));

app.listen(PORT, () => {
  console.log(`🚀 Dev server running at http://localhost:${PORT}`);
  console.log(`   Table : ${process.env.TABLE_NAME}`);
  console.log(`   Region: ${process.env.AWS_REGION}`);
  console.log(`   Tenant: ${DEV_CLAIMS['custom:tenantId']}`);
});
