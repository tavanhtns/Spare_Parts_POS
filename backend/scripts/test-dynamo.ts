import 'dotenv/config';
import { ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { docClient, TABLE_NAME } from '../src/lib/dynamo';
import { ScanCommand } from '@aws-sdk/lib-dynamodb';

async function main() {
  console.log('🔌 Testing DynamoDB connection...');
  console.log('   Region:', process.env.AWS_REGION ?? 'ap-southeast-1');
  console.log('   Table :', TABLE_NAME);

  try {
    // List tables to verify credentials work
    const { DynamoDBClient } = await import('@aws-sdk/client-dynamodb');
    const raw = new DynamoDBClient({
      region: process.env.AWS_REGION ?? 'ap-southeast-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });
    const tables = await raw.send(new ListTablesCommand({}));
    console.log('✅ Connected! Tables found:', tables.TableNames);

    if (tables.TableNames?.includes(TABLE_NAME)) {
      console.log(`✅ Table "${TABLE_NAME}" exists`);
      const scan = await docClient.send(new ScanCommand({ TableName: TABLE_NAME, Limit: 3 }));
      console.log(`   Sample items (up to 3):`, JSON.stringify(scan.Items, null, 2));
    } else {
      console.log(`⚠️  Table "${TABLE_NAME}" NOT found. Need to create it.`);
      console.log('   Run: pnpm --filter @pos/backend run create-table');
    }
  } catch (err: any) {
    console.error('❌ Connection failed:', err.message);
  }
}

main();
