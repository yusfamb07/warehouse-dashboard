// app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
// import dbConnect from "@/lib/db";
// import User from "@/models/User";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { username, email, password, role } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { success: false, message: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    // cek kalau user sudah ada
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email sudah terdaftar" },
        { status: 400 }
      );
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // default role = "viewer" kalau tidak dikirim
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: role || "viewer",
    });

    await newUser.save();

    return NextResponse.json(
      {
        success: true,
        message: "Registrasi berhasil",
        user: {
          id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Register Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

