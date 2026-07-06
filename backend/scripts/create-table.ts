import 'dotenv/config';
import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
  BillingMode,
} from '@aws-sdk/client-dynamodb';

const TABLE_NAME = process.env.TABLE_NAME ?? 'PosTable-dev';
const REGION = process.env.AWS_REGION ?? 'ap-southeast-1';

const client = new DynamoDBClient({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

async function main() {
  console.log(`🔨 Creating table "${TABLE_NAME}" in ${REGION}...`);

  try {
    // Check if already exists
    await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
    console.log(`✅ Table "${TABLE_NAME}" already exists.`);
    return;
  } catch (e: any) {
    if (e.name !== 'ResourceNotFoundException') throw e;
  }

  await client.send(
    new CreateTableCommand({
      TableName: TABLE_NAME,
      BillingMode: BillingMode.PAY_PER_REQUEST,
      AttributeDefinitions: [
        { AttributeName: 'PK',     AttributeType: 'S' },
        { AttributeName: 'SK',     AttributeType: 'S' },
        { AttributeName: 'GSI1PK', AttributeType: 'S' },
        { AttributeName: 'GSI1SK', AttributeType: 'S' },
      ],
      KeySchema: [
        { AttributeName: 'PK', KeyType: 'HASH'  },
        { AttributeName: 'SK', KeyType: 'RANGE' },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'GSI1',
          KeySchema: [
            { AttributeName: 'GSI1PK', KeyType: 'HASH'  },
            { AttributeName: 'GSI1SK', KeyType: 'RANGE' },
          ],
          Projection: { ProjectionType: 'ALL' },
        },
      ],
      Tags: [
        { Key: 'Project', Value: 'SparePartsPOS' },
        { Key: 'Env',     Value: 'dev' },
      ],
    })
  );

  console.log(`✅ Table "${TABLE_NAME}" created successfully!`);
  console.log('');
  console.log('Schema:');
  console.log('  PK  (String)    — TENANT#<tenantId>  |  SALE#<saleId>');
  console.log('  SK  (String)    — PRODUCT#<sku>  |  SALE#<date>#<id>  |  CUSTOMER#<id>');
  console.log('  GSI1PK (String) — SALE#DATE#<date>  |  REPORT#<tenantId>');
  console.log('  GSI1SK (String) — ISO datetime');
}

main().catch(err => {
  console.error('❌ Failed:', err.message);
  process.exit(1);
});
