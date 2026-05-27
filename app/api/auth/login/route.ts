import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Demo login: accepts any credentials and returns a demo user + token.
export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Create a demo user object based on provided email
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
  } catch (error) {
    return NextResponse.json({ message: 'Login failed' }, { status: 500 });
  }
}