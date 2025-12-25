# 💳 Hướng Dẫn Tích Hợp Thanh Toán và Quản Lý Subscription

## 📋 Mục Lục

1. [Tổng Quan](#tổng-quan)
2. [Database Schema](#database-schema)
3. [Payment Gateway Setup](#payment-gateway-setup)
4. [Bank Transfer Setup](#bank-transfer-setup)
5. [API Implementation](#api-implementation)
6. [Role-Based Access Control](#role-based-access-control)
7. [Frontend Integration](#frontend-integration)
8. [Testing](#testing)
9. [Security Best Practices](#security-best-practices)

---

## 🎯 Tổng Quan

Hệ thống subscription với 3 gói:
- **Free**: Gói miễn phí, giới hạn features
- **Premium**: Gói trả phí hàng tháng/năm
- **Lifetime**: Gói trả một lần, dùng mãi mãi

### Payment Methods:
1. **Credit Card**: Stripe, PayPal, VNPay (cho Việt Nam)
2. **Bank Transfer**: Chuyển khoản ngân hàng (manual verification)

---

## 🗄️ Database Schema

### Bước 1: Update Prisma Schema

Thêm các models mới vào `prisma/schema.prisma`:

```prisma
// Thêm vào User model
model User {
  id                   String    @id @default(uuid()) @db.Uuid
  email                String    @unique @db.Citext
  passwordHash         String?   @map("password_hash")
  role                 String    @default("user") // user, premium, admin
  subscriptionPlan     String    @default("free") // free, premium, lifetime
  subscriptionStatus  String    @default("active") // active, cancelled, expired
  subscriptionEndsAt   DateTime? @map("subscription_ends_at")
  locale               String    @default("vi")
  name                 String?
  lastName             String?   @map("last_name")
  country              String?
  timezone             String?
  resetPasswordToken   String?   @map("reset_password_token")
  resetPasswordExpires DateTime? @map("reset_password_expires")
  createdAt            DateTime  @default(now()) @map("created_at")
  updatedAt            DateTime  @updatedAt @map("updated_at")

  sessions      Session[]
  files         File[]
  jobs          Job[]
  auditLogs     AuditLog[]
  oauthAccounts OAuthAccount[]
  subscriptions Subscription[]
  payments      Payment[]

  @@map("users")
}

// Model mới: Subscription
model Subscription {
  id                String   @id @default(uuid()) @db.Uuid
  userId            String   @map("user_id") @db.Uuid
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  plan              String   // free, premium, lifetime
  status            String   // active, cancelled, expired
  paymentMethod     String?  @map("payment_method") // stripe, paypal, vnpay, bank_transfer
  paymentProviderId String?  @map("payment_provider_id") // ID từ payment gateway
  startsAt          DateTime @default(now()) @map("starts_at")
  endsAt            DateTime? @map("ends_at") // null cho lifetime
  cancelledAt       DateTime? @map("cancelled_at")
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  payments Payment[]

  @@index([userId])
  @@index([status])
  @@map("subscriptions")
}

// Model mới: Payment
model Payment {
  id                String   @id @default(uuid()) @db.Uuid
  userId            String   @map("user_id") @db.Uuid
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  subscriptionId    String?  @map("subscription_id") @db.Uuid
  subscription      Subscription? @relation(fields: [subscriptionId], references: [id], onDelete: SetNull)
  amount            Decimal  @db.Decimal(10, 2) // Số tiền
  currency          String   @default("USD") // USD, VND
  status            String   // pending, completed, failed, refunded
  paymentMethod     String   @map("payment_method") // stripe, paypal, vnpay, bank_transfer
  paymentProviderId String?  @map("payment_provider_id") // ID từ payment gateway
  transactionId     String?  @map("transaction_id") // Transaction ID từ bank
  bankName          String?  @map("bank_name") // Tên ngân hàng (cho bank transfer)
  bankAccount       String?  @map("bank_account") // Số tài khoản (cho bank transfer)
  notes             String?  // Ghi chú
  metadata          Json?    // Additional data
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  @@index([userId])
  @@index([status])
  @@index([paymentProviderId])
  @@map("payments")
}
```

### Bước 2: Tạo Migration

```bash
# Tạo migration
npx prisma migrate dev --name add_subscription_and_payment

# Generate Prisma Client
npx prisma generate
```

---

## 💳 Payment Gateway Setup

### Option 1: Stripe (Khuyến nghị cho International)

#### 1.1. Đăng Ký Stripe

1. Truy cập: https://stripe.com
2. Đăng ký tài khoản
3. Lấy **Publishable Key** và **Secret Key** từ Dashboard
4. Setup webhook endpoint để nhận payment events

#### 1.2. Cài Đặt Package

```bash
npm install stripe @stripe/stripe-js
```

#### 1.3. Environment Variables

```env
# .env.local
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_PREMIUM_MONTHLY=price_...
STRIPE_PRICE_ID_PREMIUM_YEARLY=price_...
STRIPE_PRICE_ID_LIFETIME=price_...
```

#### 1.4. Tạo Stripe Products và Prices

Trong Stripe Dashboard:
1. **Products** → Create Product
2. Tạo 3 products:
   - Premium Monthly ($9.99/month)
   - Premium Yearly ($99.99/year)
   - Lifetime ($299.99 one-time)
3. Copy **Price ID** vào `.env.local`

### Option 2: VNPay (Cho Việt Nam)

#### 2.1. Đăng Ký VNPay

1. Truy cập: https://sandbox.vnpayment.vn
2. Đăng ký merchant account
3. Lấy **TmnCode** và **HashSecret**

#### 2.2. Cài Đặt Package

```bash
npm install crypto
```

#### 2.3. Environment Variables

```env
# .env.local
VNPAY_TMN_CODE=your_tmn_code
VNPAY_HASH_SECRET=your_hash_secret
VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNPAY_RETURN_URL=https://yourdomain.com/payment/vnpay/callback
```

### Option 3: PayPal

#### 3.1. Đăng Ký PayPal

1. Truy cập: https://developer.paypal.com
2. Tạo app và lấy **Client ID** và **Secret**

#### 3.2. Cài Đặt Package

```bash
npm install @paypal/checkout-server-sdk
```

#### 3.3. Environment Variables

```env
# .env.local
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
PAYPAL_MODE=sandbox # hoặc live
```

---

## 🏦 Bank Transfer Setup

### Cấu Hình

1. **Tạo tài khoản ngân hàng** để nhận thanh toán
2. **Thông tin ngân hàng** (hiển thị cho user):
   - Tên ngân hàng
   - Số tài khoản
   - Chủ tài khoản
   - Nội dung chuyển khoản format

### Environment Variables

```env
# .env.local
BANK_NAME=Vietcombank
BANK_ACCOUNT=1234567890
BANK_ACCOUNT_HOLDER=Your Company Name
BANK_BRANCH=Chi nhánh Hà Nội
```

### Manual Verification Process

1. User chọn "Bank Transfer"
2. Hiển thị thông tin ngân hàng
3. User upload screenshot chuyển khoản
4. Admin verify và activate subscription

---

## 🔌 API Implementation

### 1. Create Checkout Session (Stripe)

**File:** `src/app/api/payments/stripe/create-checkout/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { requireSession } from "@/lib/role-guard";
import { prisma } from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
});

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireSession(req);
    if (!auth.ok) {
      return auth.res;
    }

    const { userId } = auth.session;
    const { plan, period } = await req.json(); // plan: premium, period: monthly/yearly/lifetime

    // Validate plan
    const validPlans = ['premium'];
    const validPeriods = ['monthly', 'yearly', 'lifetime'];
    
    if (!validPlans.includes(plan) || !validPeriods.includes(period)) {
      return NextResponse.json(
        { success: false, error: "Invalid plan or period" },
        { status: 400 }
      );
    }

    // Get price ID from environment
    const priceIdMap: Record<string, string> = {
      'monthly': process.env.STRIPE_PRICE_ID_PREMIUM_MONTHLY!,
      'yearly': process.env.STRIPE_PRICE_ID_PREMIUM_YEARLY!,
      'lifetime': process.env.STRIPE_PRICE_ID_LIFETIME!,
    };

    const priceId = priceIdMap[period];
    if (!priceId) {
      return NextResponse.json(
        { success: false, error: "Price not configured" },
        { status: 500 }
      );
    }

    // Get user email
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      mode: period === 'lifetime' ? 'payment' : 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      customer_email: user.email,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?cancelled=true`,
      metadata: {
        userId,
        plan,
        period,
      },
    });

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      url: session.url,
    });

  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
```

### 2. Stripe Webhook Handler

**File:** `src/app/api/payments/stripe/webhook/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
});

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "No signature" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentSucceeded(invoice);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(invoice);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const plan = session.metadata?.plan || 'premium';
  const period = session.metadata?.period || 'monthly';

  if (!userId) {
    console.error("No userId in session metadata");
    return;
  }

  // Calculate subscription end date
  let endsAt: Date | null = null;
  if (period === 'monthly') {
    endsAt = new Date();
    endsAt.setMonth(endsAt.getMonth() + 1);
  } else if (period === 'yearly') {
    endsAt = new Date();
    endsAt.setFullYear(endsAt.getFullYear() + 1);
  } else if (period === 'lifetime') {
    endsAt = null; // Lifetime never expires
  }

  // Create subscription
  const subscription = await prisma.subscription.create({
    data: {
      userId,
      plan,
      status: 'active',
      paymentMethod: 'stripe',
      paymentProviderId: session.id,
      startsAt: new Date(),
      endsAt,
    },
  });

  // Create payment record
  await prisma.payment.create({
    data: {
      userId,
      subscriptionId: subscription.id,
      amount: (session.amount_total || 0) / 100, // Convert from cents
      currency: session.currency?.toUpperCase() || 'USD',
      status: 'completed',
      paymentMethod: 'stripe',
      paymentProviderId: session.payment_intent as string,
      metadata: {
        sessionId: session.id,
        customerId: session.customer as string,
      },
    },
  });

  // Update user
  await prisma.user.update({
    where: { id: userId },
    data: {
      role: 'premium',
      subscriptionPlan: plan,
      subscriptionStatus: 'active',
      subscriptionEndsAt: endsAt,
    },
  });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  // Update subscription status
  const dbSubscription = await prisma.subscription.findFirst({
    where: { paymentProviderId: subscription.id },
  });

  if (dbSubscription) {
    await prisma.subscription.update({
      where: { id: dbSubscription.id },
      data: {
        status: subscription.status === 'active' ? 'active' : 'cancelled',
        endsAt: subscription.current_period_end
          ? new Date(subscription.current_period_end * 1000)
          : null,
      },
    });
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const dbSubscription = await prisma.subscription.findFirst({
    where: { paymentProviderId: subscription.id },
  });

  if (dbSubscription) {
    await prisma.subscription.update({
      where: { id: dbSubscription.id },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
      },
    });

    // Update user to free
    await prisma.user.update({
      where: { id: dbSubscription.userId },
      data: {
        role: 'user',
        subscriptionPlan: 'free',
        subscriptionStatus: 'expired',
      },
    });
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  // Handle recurring payment
  const subscriptionId = invoice.subscription as string;
  const dbSubscription = await prisma.subscription.findFirst({
    where: { paymentProviderId: subscriptionId },
  });

  if (dbSubscription && invoice.amount_paid) {
    await prisma.payment.create({
      data: {
        userId: dbSubscription.userId,
        subscriptionId: dbSubscription.id,
        amount: invoice.amount_paid / 100,
        currency: invoice.currency.toUpperCase(),
        status: 'completed',
        paymentMethod: 'stripe',
        paymentProviderId: invoice.id,
      },
    });
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  // Handle failed payment
  const subscriptionId = invoice.subscription as string;
  const dbSubscription = await prisma.subscription.findFirst({
    where: { paymentProviderId: subscriptionId },
  });

  if (dbSubscription) {
    await prisma.payment.create({
      data: {
        userId: dbSubscription.userId,
        subscriptionId: dbSubscription.id,
        amount: (invoice.amount_due || 0) / 100,
        currency: invoice.currency.toUpperCase(),
        status: 'failed',
        paymentMethod: 'stripe',
        paymentProviderId: invoice.id,
      },
    });
  }
}
```

### 3. Bank Transfer API

**File:** `src/app/api/payments/bank-transfer/create/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/role-guard";
import { prisma } from "@/lib/prisma";

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireSession(req);
    if (!auth.ok) {
      return auth.res;
    }

    const { userId } = auth.session;
    const { plan, period, transactionId, bankName, bankAccount, notes } = await req.json();

    // Validate
    if (!plan || !period) {
      return NextResponse.json(
        { success: false, error: "Plan and period are required" },
        { status: 400 }
      );
    }

    // Get pricing
    const pricing = getPricing(plan, period);
    if (!pricing) {
      return NextResponse.json(
        { success: false, error: "Invalid plan or period" },
        { status: 400 }
      );
    }

    // Create pending payment
    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: pricing.amount,
        currency: pricing.currency,
        status: 'pending',
        paymentMethod: 'bank_transfer',
        transactionId,
        bankName,
        bankAccount,
        notes,
        metadata: {
          plan,
          period,
          requestedAt: new Date().toISOString(),
        },
      },
    });

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      message: "Payment request created. Please wait for admin verification.",
      bankInfo: {
        name: process.env.BANK_NAME,
        account: process.env.BANK_ACCOUNT,
        holder: process.env.BANK_ACCOUNT_HOLDER,
        branch: process.env.BANK_BRANCH,
      },
    });

  } catch (error) {
    console.error("Bank transfer payment error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create payment request" },
      { status: 500 }
    );
  }
}

function getPricing(plan: string, period: string) {
  const pricing: Record<string, Record<string, { amount: number; currency: string }>> = {
    premium: {
      monthly: { amount: 9.99, currency: 'USD' },
      yearly: { amount: 99.99, currency: 'USD' },
      lifetime: { amount: 299.99, currency: 'USD' },
    },
  };

  return pricing[plan]?.[period];
}
```

### 4. Admin Verify Bank Transfer

**File:** `src/app/api/admin/payments/verify/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireSuperAdminApi(req);
    if (!auth.ok) {
      return auth.res;
    }

    const { paymentId, action } = await req.json(); // action: approve, reject

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Invalid action" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { user: true },
    });

    if (!payment) {
      return NextResponse.json(
        { success: false, error: "Payment not found" },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      // Update payment status
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'completed' },
      });

      // Get plan info from metadata
      const metadata = payment.metadata as any;
      const plan = metadata.plan || 'premium';
      const period = metadata.period || 'monthly';

      // Calculate subscription end date
      let endsAt: Date | null = null;
      if (period === 'monthly') {
        endsAt = new Date();
        endsAt.setMonth(endsAt.getMonth() + 1);
      } else if (period === 'yearly') {
        endsAt = new Date();
        endsAt.setFullYear(endsAt.getFullYear() + 1);
      } else if (period === 'lifetime') {
        endsAt = null;
      }

      // Create subscription
      const subscription = await prisma.subscription.create({
        data: {
          userId: payment.userId,
          plan,
          status: 'active',
          paymentMethod: 'bank_transfer',
          startsAt: new Date(),
          endsAt,
        },
      });

      // Update subscription ID in payment
      await prisma.payment.update({
        where: { id: paymentId },
        data: { subscriptionId: subscription.id },
      });

      // Update user
      await prisma.user.update({
        where: { id: payment.userId },
        data: {
          role: 'premium',
          subscriptionPlan: plan,
          subscriptionStatus: 'active',
          subscriptionEndsAt: endsAt,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Payment approved and subscription activated",
      });
    } else {
      // Reject payment
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'failed' },
      });

      return NextResponse.json({
        success: true,
        message: "Payment rejected",
      });
    }

  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to verify payment" },
      { status: 500 }
    );
  }
}
```

---

## 🔐 Role-Based Access Control

### Update Role Guard

**File:** `src/lib/role-guard.ts` (update existing)

```typescript
export type UserRole = 'user' | 'premium' | 'admin' | 'super_admin';

export function hasPremiumAccess(user: { role: string; subscriptionPlan: string; subscriptionStatus: string; subscriptionEndsAt?: Date | null }): boolean {
  // Check if user has premium or lifetime plan
  if (user.role === 'premium' || user.role === 'admin' || user.role === 'super_admin') {
    // Check if subscription is still active
    if (user.subscriptionPlan === 'lifetime') {
      return true; // Lifetime never expires
    }
    
    if (user.subscriptionStatus === 'active' && user.subscriptionEndsAt) {
      return new Date() < new Date(user.subscriptionEndsAt);
    }
    
    return user.subscriptionStatus === 'active';
  }
  
  return false;
}

export async function requirePremium(req: NextRequest) {
  const auth = await requireSession(req);
  if (!auth.ok) {
    return auth.res;
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.session.userId },
    select: {
      role: true,
      subscriptionPlan: true,
      subscriptionStatus: true,
      subscriptionEndsAt: true,
    },
  });

  if (!user || !hasPremiumAccess(user)) {
    return NextResponse.json(
      { success: false, error: "Premium subscription required" },
      { status: 403 }
    );
  }

  return { ok: true, user, session: auth.session };
}
```

### Usage in API Routes

```typescript
// Example: Premium-only feature
export async function POST(req: NextRequest) {
  const auth = await requirePremium(req);
  if (!auth.ok) {
    return auth.res;
  }

  // Premium feature logic here
  // ...
}
```

---

## 🎨 Frontend Integration

### 1. Pricing Page

**File:** `src/app/pricing/page.tsx`

```typescript
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { toast } from "sonner";

const plans = [
  {
    name: "Free",
    price: 0,
    period: "forever",
    features: [
      "10 file conversions/month",
      "Basic tools access",
      "Community support",
    ],
  },
  {
    name: "Premium",
    price: 9.99,
    period: "month",
    features: [
      "Unlimited file conversions",
      "All premium tools",
      "Priority support",
      "Advanced OCR",
      "No file size limits",
    ],
  },
  {
    name: "Lifetime",
    price: 299.99,
    period: "one-time",
    features: [
      "Everything in Premium",
      "Pay once, use forever",
      "Future features included",
      "Lifetime support",
    ],
  },
];

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscribe = async (plan: string, period: string) => {
    setLoading(`${plan}-${period}`);

    try {
      // Call API to create checkout session
      const response = await fetch("/api/payments/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, period }),
      });

      const data = await response.json();

      if (data.success && data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Failed to create checkout");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to start payment");
      setLoading(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-muted-foreground">
          Select the perfect plan for your needs
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <Card key={plan.name} className="relative">
            {plan.name === "Premium" && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                  Popular
                </span>
              </div>
            )}
            <CardHeader>
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">${plan.price}</span>
                {plan.period !== "forever" && plan.period !== "one-time" && (
                  <span className="text-muted-foreground">/{plan.period}</span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              {plan.name === "Free" ? (
                <Button className="w-full" variant="outline" disabled>
                  Current Plan
                </Button>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => {
                    if (plan.name === "Premium") {
                      handleSubscribe("premium", "monthly");
                    } else if (plan.name === "Lifetime") {
                      handleSubscribe("premium", "lifetime");
                    }
                  }}
                  disabled={loading === `${plan.name.toLowerCase()}-${plan.period}`}
                >
                  {loading === `${plan.name.toLowerCase()}-${plan.period}`
                    ? "Processing..."
                    : "Subscribe"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
```

### 2. Payment Success Page

**File:** `src/app/payment/success/page.tsx`

```typescript
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      // Verify payment with backend
      fetch(`/api/payments/stripe/verify?session_id=${sessionId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setLoading(false);
          }
        });
    }
  }, [sessionId]);

  if (loading) {
    return <div>Verifying payment...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
      <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
      <p className="text-muted-foreground mb-8">
        Your subscription has been activated. Enjoy premium features!
      </p>
      <Button asChild>
        <Link href="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  );
}
```

---

## 🧪 Testing

### Test Stripe Webhook Locally

```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/payments/stripe/webhook

# Trigger test events
stripe trigger checkout.session.completed
```

### Test Bank Transfer Flow

1. Create payment request
2. Admin verify payment
3. Check user subscription status

---

## 🔒 Security Best Practices

1. **Never expose secret keys** in client-side code
2. **Verify webhook signatures** before processing
3. **Validate payment amounts** server-side
4. **Use HTTPS** for all payment endpoints
5. **Log all payment events** for audit
6. **Implement rate limiting** on payment endpoints
7. **Sanitize user input** in bank transfer forms

---

## ✅ Checklist Implementation

- [ ] Update Prisma schema
- [ ] Run migration
- [ ] Setup Stripe account
- [ ] Configure environment variables
- [ ] Implement Stripe checkout API
- [ ] Implement Stripe webhook handler
- [ ] Implement bank transfer API
- [ ] Create admin verification page
- [ ] Update role guard
- [ ] Create pricing page
- [ ] Create payment success page
- [ ] Test payment flows
- [ ] Setup monitoring and alerts

---

## 📚 Resources

- **Stripe Docs**: https://stripe.com/docs
- **VNPay Docs**: https://sandbox.vnpayment.vn/apis/
- **PayPal Docs**: https://developer.paypal.com/docs

