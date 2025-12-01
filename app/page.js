"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function HomePage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div style={{ padding: "2rem" }}>Loading...</div>;
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Final Project 6701060</h1>

      {session ? (
        <>
          <p>Welcome, {session.user?.email}</p>
          <p>
            Go to{" "}
            <Link href="/products" style={{ color: "cyan" }}>
              Products Page
            </Link>
          </p>
          <p>
            Or{" "}
            <Link href="/register" style={{ color: "cyan" }}>
              Register another user
            </Link>
          </p>
        </>
      ) : (
        <>
          <p>You are not logged in.</p>
          <p>
            <Link href="/login" style={{ color: "cyan" }}>
              Go to Login
            </Link>
          </p>
          <p>
            Or{" "}
            <Link href="/register" style={{ color: "cyan" }}>
              Create a new account
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
