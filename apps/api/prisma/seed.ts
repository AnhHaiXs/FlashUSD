import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const user = await prisma.account.upsert({
    where: { email: 'user@flashusd.local' },
    update: {},
    create: { email: 'user@flashusd.local', role: 'USER' },
  });

  const merchant = await prisma.account.upsert({
    where: { email: 'merchant@flashusd.local' },
    update: {},
    create: { email: 'merchant@flashusd.local', role: 'MERCHANT' },
  });

  await prisma.wallet.upsert({
    where: { address: 'arc_user_wallet_001' },
    update: { balanceUsdc: '1500.000000' },
    create: {
      accountId: user.id,
      address: 'arc_user_wallet_001',
      balanceUsdc: '1500.000000',
    },
  });

  await prisma.wallet.upsert({
    where: { address: 'arc_merchant_wallet_001' },
    update: { balanceUsdc: '300.000000' },
    create: {
      accountId: merchant.id,
      address: 'arc_merchant_wallet_001',
      balanceUsdc: '300.000000',
    },
  });

  await prisma.transfer.create({
    data: {
      senderAccountId: user.id,
      recipient: 'arc_friend_wallet_009',
      amountUsdc: '12.500000',
      feeUsdc: '0.125000',
      netUsdc: '12.375000',
      status: 'CONFIRMED',
      stateTimeline: {
        createdAt: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        confirmedAt: new Date().toISOString(),
      },
    },
  });

  await prisma.payment.create({
    data: {
      merchantAccountId: merchant.id,
      amountUsdc: '45.000000',
      status: 'ACTIVE',
      expiresAt: new Date(Date.now() + 1000 * 60 * 30),
      checkoutToken: 'checkout_demo_001',
      stateTimeline: { createdAt: new Date().toISOString(), activeAt: new Date().toISOString() },
      metadata: { orderId: 'ORDER-001' },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
