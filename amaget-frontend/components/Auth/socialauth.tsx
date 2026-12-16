"use client";
import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";

export default function SocialAuth({
  action,
}: {
  action: "Sign in" | "Sign up";
}) {
  const router = useRouter();
  return (
    <div>
      <div className="flex items-center gap-4 text-sm text-foreground/60">
        <span className="h-px flex-1 bg-black/20" />
        <span>Or {action.toLowerCase()} with</span>
        <span className="h-px flex-1 bg-black/20" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {/*<button type="button" aria-label={`${action} with Google`} className={socialButton}>
          <GoogleIcon className="size-5" />
          Google
        </button>*/}

        <GoogleLogin
          onSuccess={async (response) => {
            try {
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_BASEURL}/auth/google`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  credentials: "include",
                  body: JSON.stringify({
                    credential: response.credential,
                  }),
                },
              );

              const data = await res.json();
              router.push("/");

              console.log(data);
            } catch (error) {
              console.error("Google login error:", error);
            }
          }}
          onError={() => {
            console.log("Google Login Failed");
          }}
        />
      </div>
    </div>
  );
}
