import { NextApiRequest, NextApiResponse } from "next";
import { supabase } from "@/config/supabase/supabase.client";
import { hashPassword } from "@/utils/passwordHash";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method not allowed" });

  const { email, password } = req.body;

  const hashed = await hashPassword(password);

  const { data, error } = await supabase
    .from("super_admin")
    .insert({
      email,
      password_hash: hashed,
      role: "super_admin",
      is_active: true,
    })
    .select("*")
    // .single();
console.log("INSERT RESULT:", data, error);

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  return res.status(200).json({ message: "Admin created", data });
}
