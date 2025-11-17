import type { GetServerSideProps } from "next";

// Signup page intentionally disabled. Redirect to login (login-only flow).
export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: "/auth/login",
      permanent: false,
    },
  };
};

export default function DisabledSignup() {
  return null;
}
