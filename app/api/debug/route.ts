import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'

function mask(s?: string) {
  if (!s) return null
  if (s.length <= 8) return '***'
  return `${s.slice(0, 6)}...${s.slice(-4)}`
}

export async function GET() {
  const info: Record<string, any> = {
    MONGODB_URI: process.env.MONGODB_URI ? `set (len=${process.env.MONGODB_URI.length})` : 'not set',
    JWT_SECRET: process.env.JWT_SECRET ? `set (len=${process.env.JWT_SECRET.length})` : 'not set',
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL || null,
  }

  try {
    await connectDB()
    info.db = { connected: true }
    return NextResponse.json({ ok: true, info })
  } catch (err: any) {
    return NextResponse.json({ ok: false, info, error: String(err) }, { status: 500 })
  }
}
