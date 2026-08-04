import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

import { redisCache } from '@/lib/redis';

export async function GET() {
  try {
    const cached = await redisCache.get<any[]>('coldco_cached_products');
    if (cached) {
      return NextResponse.json(cached);
    }

    const products = await db.product.findMany();
    await redisCache.set('coldco_cached_products', products, 3600); // 1 hour TTL

    return new NextResponse(JSON.stringify(products), {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export function clearProductCache() {
  redisCache.delete('coldco_cached_products').catch(() => {});
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category, sku, price, currency, hsCode, imageUrl } = body;
    
    if (!name || !category || !sku || !price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const product = await db.product.create({
      data: { name, category, sku, price: parseFloat(price), currency: currency || 'GBP', hsCode, imageUrl: imageUrl || null }
    });

    clearProductCache();

    await db.auditLog.create({
      data: {
        action: 'PRODUCT_CREATE',
        details: `Created new catalog product: ${name} (SKU: ${sku}) priced at £${price}`,
      }
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });
    }
    
    const body = await request.json();
    const { name, category, sku, price, currency, hsCode, imageUrl } = body;

    const updated = await db.product.update({
      where: { id },
      data: {
        name,
        category,
        sku,
        price: price ? parseFloat(price) : undefined,
        currency,
        hsCode,
        imageUrl,
      }
    });

    clearProductCache();

    await db.auditLog.create({
      data: {
        action: 'PRODUCT_UPDATE',
        details: `Updated catalog product ID: ${id} to ${name} (SKU: ${sku})`,
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });
    }

    await db.product.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        action: 'PRODUCT_DELETE',
        details: `Deleted catalog product ID: ${id}`,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
