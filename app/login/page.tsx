import { signIn } from "@/auth"

export default function LoginPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <div className="text-center space-y-6">
                <h1 className="text-3xl font-bold text-foreground">StreamFlow</h1>
                <p className="text-muted-foreground">Sign in to manage your streams</p>
                <form action={async () => {
                    "use server"
                    await signIn('dynamics', { redirectTo: '/' })
                }}>
                    <button
                        type="submit"
                        className="px-8 py-3 bg-white text-black rounded-md font-medium hover:bg-zinc-200 transition-colors"
                    >
                        Sign In with Dynamics
                    </button>
                </form>
            </div>
        </div>
    )
}
