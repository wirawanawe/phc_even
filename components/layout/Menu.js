'use client'
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function Menu() {
  const { isAuthenticated, isAdmin } = useAuth()

  return (
    <ul className="main-menu__list">
      <li>
        <Link href="/">Home</Link>
      </li>
      <li>
        <Link href="/tickets">Tickets</Link>
      </li>
      {isAdmin && (
        <li>
          <Link href="/admin">Admin</Link>
        </li>
      )}
      <li>
        <Link href="/contact">Contact</Link>
      </li>
    </ul>
  );
}
