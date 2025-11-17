import { NextApiRequest, NextApiResponse } from "next";
import { supabase } from "./supabase/supabase.client";

export async function requireAuth(req: NextApiRequest, res: NextApiResponse) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  return data.user;
}
