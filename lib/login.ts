"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function loginUser(formData: FormData) {
  const email = String(formData.get("email"));
  const password = String(formData.get("password"));

  const existingUser = await db.user.findUnique({ where: { email } });

  if (!existingUser) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.user.create({ data: { email, password: hashedPassword } });
    console.log("account created for:", email);
    return;
  }

  const passwordMatches = await bcrypt.compare(password, existingUser.password);
  if (!passwordMatches) {
    console.log("wrong password for:", email);
    return;
  }

  console.log("login success:", email);
}
