import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "@/models/User";
import { connectDB } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const useStatic = process.env.USE_STATIC_LOGIN === 'true'

    if (useStatic) {
      // Demo/static login: accept any credentials and return a demo user
      const demoUser = {
        id: email || `guest_${Date.now()}`,
        name: email ? email.split('@')[0] : 'Guest User',
        email: email || 'guest@example.com',
        role: email === 'admin@example.com' ? 'admin' : 'student',
        avatar: null,
        enrolledCourses: [],
        createdAt: new Date().toISOString(),
      } as any;

      const secret = process.env.JWT_SECRET || 'demo-secret'
      const token = jwt.sign({ id: demoUser.id, role: demoUser.role }, secret, { expiresIn: '1d' })

      return NextResponse.json({ message: 'Login successful (demo)', token, user: demoUser });
    }

    // DB-backed login
    await connectDB()
    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 400 })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 400 })
    }

    const secret = process.env.JWT_SECRET as string
    const token = jwt.sign({ id: user._id, role: (user as any).role }, secret, { expiresIn: '1d' })

    const returned = user.toObject ? user.toObject() : JSON.parse(JSON.stringify(user))
    delete returned.password

    return NextResponse.json({ message: 'Login successful', token, user: returned })
  } catch (error: any) {
    console.error('Login error:', error)
    return NextResponse.json({ message: 'Login failed' }, { status: 500 })
  }
}