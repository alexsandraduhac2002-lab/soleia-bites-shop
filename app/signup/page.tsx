import { loginUser } from "@/lib/login";
import Link from "next/link";

export default function UsersPage() {
    return (
        <div className="flex flex-1 flex-col items-center justify-center bg-amber-50 px-6 py-24">
            <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
                <h1 className="text-center text-2xl font-semibold text-zinc-900">
                    Create your account
                </h1>
                <p className="mt-2 text-center text-sm text-zinc-600">
                    Sign up to access our menu and place orders online.
                </p>

                <form action={loginUser} className="mt-6 flex flex-col gap-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-zinc-700"
                        >
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            required
                            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-zinc-700"
                        >
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            required
                            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="block text-sm font-medium text-zinc-700"
                        >
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            name="confirmPassword"
                            id="confirmPassword"
                            required
                            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        className="mt-2 rounded-full bg-amber-700 px-8 py-3 text-base font-medium text-white transition-colors hover:bg-amber-800"
                    >
                        Sign up
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-zinc-600">
                    Do you already have an account?{" "}
                    <Link href="/login/users" className="font-medium text-amber-700 hover:underline">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}