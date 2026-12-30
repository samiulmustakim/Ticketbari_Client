import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function forwardSetCookies(backendRes, nextRes) {
  const getSetCookie = backendRes.headers?.getSetCookie;
  const list =
    typeof getSetCookie === "function"
      ? getSetCookie.call(backendRes.headers)
      : backendRes.headers?.get("set-cookie")
      ? [backendRes.headers.get("set-cookie")]
      : [];

  for (const raw of list) {
    if (!raw) continue;
    const cleaned = raw.replace(/;\s*Domain=[^;]+/gi, "");
    nextRes.headers.append("set-cookie", cleaned);
  }
}

export async function POST() {
  try {
    const reqHeaders = await headers();
    const cookieHeader = reqHeaders.get("cookie") || "";

    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "No active BetterAuth session found." },
        { status: 401 }
      );
    }

    const payload = {
      name: session.user.name || session.user.email.split("@")[0],
      email: session.user.email,
      photoURL: session.user.image || "https://i.ibb.co/4pDNDk1/avatar.png",
      provider: "google",
    };

    const res = await fetch(`${API_BASE}/api/auth/google-sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(cookieHeader ? { cookie: cookieHeader } : {}),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || "Failed to sync user with backend." },
        { status: res.status }
      );
    }

    const response = NextResponse.json(data);
    forwardSetCookies(res, response);

    const token = data?.token || data?.accessToken || data?.data?.token;
    if (token) {
      response.cookies.set("token", token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Google session sync failed." },
      { status: 500 }
    );
  }
}