import 'dotenv/config';
import { docClient, TABLE_NAME } from '../src/lib/dynamo';
import { PutCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';

const TENANT = 'TENANT#01';

const items = [
  // ========== PRODUCTS ==========
  {
    PK: TENANT, SK: 'PRODUCT#NGK-BPR6ES',
    GSI1PK: 'PRODUCT#CATEGORY#SPARK_PLUG', GSI1SK: 'NGK-BPR6ES',
    entityType: 'PRODUCT',
    sku: 'NGK-BPR6ES', name: 'ຫົວໝາກໄຟ NGK BPR6ES', nameEn: 'NGK Spark Plug BPR6ES',
    barcode: '4904319560069', category: 'ຫົວໝາກໄຟ',
    brand: 'NGK', unit: 'ອັນ',
    costPrice: 25000, salePrice: 45000,
    stock: 120, minStock: 20,
    location: 'A1-01', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'PRODUCT#BOSCH-F026402067',
    GSI1PK: 'PRODUCT#CATEGORY#OIL_FILTER', GSI1SK: 'BOSCH-F026402067',
    entityType: 'PRODUCT',
    sku: 'BOSCH-F026402067', name: 'ກອງນ້ຳມັນ Bosch F026402067', nameEn: 'Bosch Oil Filter',
    barcode: '3165143105459', category: 'ກອງນ້ຳມັນ',
    brand: 'Bosch', unit: 'ອັນ',
    costPrice: 35000, salePrice: 65000,
    stock: 85, minStock: 15,
    location: 'A2-03', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'PRODUCT#CASTROL-GTX-4L',
    GSI1PK: 'PRODUCT#CATEGORY#OIL', GSI1SK: 'CASTROL-GTX-4L',
    entityType: 'PRODUCT',
    sku: 'CASTROL-GTX-4L', name: 'ນ້ຳມັນເຄື່ອງ Castrol GTX 10W-40 4L', nameEn: 'Castrol GTX 10W-40 4L',
    barcode: '4008177148194', category: 'ນ້ຳມັນເຄື່ອງ',
    brand: 'Castrol', unit: 'ກ່ອງ',
    costPrice: 95000, salePrice: 145000,
    stock: 60, minStock: 10,
    location: 'B1-01', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'PRODUCT#BREMBO-P06009',
    GSI1PK: 'PRODUCT#CATEGORY#BRAKE', GSI1SK: 'BREMBO-P06009',
    entityType: 'PRODUCT',
    sku: 'BREMBO-P06009', name: 'ຜ້າເບກ Brembo P06009', nameEn: 'Brembo Brake Pad P06009',
    barcode: '8020584070209', category: 'ຜ້າເບກ',
    brand: 'Brembo', unit: 'ຊຸດ',
    costPrice: 120000, salePrice: 195000,
    stock: 40, minStock: 8,
    location: 'C1-02', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'PRODUCT#DENSO-DEN-T16EH',
    GSI1PK: 'PRODUCT#CATEGORY#SPARK_PLUG', GSI1SK: 'DENSO-DEN-T16EH',
    entityType: 'PRODUCT',
    sku: 'DENSO-DEN-T16EH', name: 'ຫົວໝາກໄຟ Denso T16EH-11', nameEn: 'Denso Iridium Spark Plug',
    barcode: '4901780178285', category: 'ຫົວໝາກໄຟ',
    brand: 'Denso', unit: 'ອັນ',
    costPrice: 45000, salePrice: 80000,
    stock: 55, minStock: 10,
    location: 'A1-02', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },

  // ========== SUPPLIERS ==========
  {
    PK: TENANT, SK: 'SUPPLIER#SUP001',
    entityType: 'SUPPLIER',
    supplierId: 'SUP001', name: 'NGK Thailand Co., Ltd.',
    contact: 'ທ້າວ ສົມຊາຍ', phone: '020-5500-1111', email: 'order@ngk-th.com',
    address: 'Bangkok, Thailand', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'SUPPLIER#SUP002',
    entityType: 'SUPPLIER',
    supplierId: 'SUP002', name: 'Brembo Vietnam',
    contact: 'ນາງ ທິດາ', phone: '020-5500-2222', email: 'sales@brembo-vn.com',
    address: 'Ho Chi Minh City, Vietnam', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'SUPPLIER#SUP003',
    entityType: 'SUPPLIER',
    supplierId: 'SUP003', name: 'ຫ້ອງການ Castrol ລາວ',
    contact: 'ທ້າວ ວິໄລ', phone: '021-450-000', email: 'castrol@laos.com',
    address: 'ວຽງຈັນ, ລາວ', status: 'ACTIVE',
    createdAt: '2024-01-01T00:00:00Z',
  },

  // ========== CUSTOMERS ==========
  {
    PK: TENANT, SK: 'CUSTOMER#CUS001',
    entityType: 'CUSTOMER',
    customerId: 'CUS001', name: 'ທ້າວ ສົມລາຍ ວັງເວ',
    gender: 'male', type: 'ບຸກຄົນ',
    phone: '020 5555 1234', email: 'somchai@gmail.com',
    location: 'ວຽງຈັນ', status: 'ACTIVE',
    points: 1250, totalPurchase: 4500000, purchaseCount: 12,
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'CUSTOMER#CUS002',
    entityType: 'CUSTOMER',
    customerId: 'CUS002', name: 'ນາງ ມາລີ ສີຄຳ',
    gender: 'female', type: 'ບຸກຄົນ',
    phone: '020 7777 5678', email: '',
    location: 'ສາວນາເຂດ', status: 'ACTIVE',
    points: 320, totalPurchase: 980000, purchaseCount: 4,
    createdAt: '2024-02-20T00:00:00Z',
  },
  {
    PK: TENANT, SK: 'CUSTOMER#CUS003',
    entityType: 'CUSTOMER',
    customerId: 'CUS003', name: 'ບໍລິສັດ ໂລຈິສຕິກ ລາວ',
    gender: 'company', type: 'ນິຕິສັກ',
    phone: '021 212121', email: 'info@laologistics.la',
    location: 'ວຽງຈັນ', status: 'VIP',
    points: 0, totalPurchase: 8900000, purchaseCount: 23,
    createdAt: '2024-03-01T00:00:00Z',
  },
];

async function seed() {
  console.log(`🌱 Seeding "${TABLE_NAME}" with ${items.length} items...`);

  // BatchWrite supports max 25 items per call
  const chunks: typeof items[] = [];
  for (let i = 0; i < items.length; i += 25) {
    chunks.push(items.slice(i, i + 25));
  }

  for (const chunk of chunks) {
    await docClient.send(
      new BatchWriteCommand({
        RequestItems: {
          [TABLE_NAME]: chunk.map((item) => ({ PutRequest: { Item: item } })),
        },
      })
    );
  }

  console.log(`✅ Seeded ${items.length} items successfully!`);
  console.log('   - Products : 5');
  console.log('   - Suppliers: 3');
  console.log('   - Customers: 3');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
