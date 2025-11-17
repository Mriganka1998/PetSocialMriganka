import type { GetServerSideProps } from "next";

// Redirect root to /auth/login so app opens login first
export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: "/superadmin",
      permanent: false,
    },
  };
};

export default function IndexPage() {
  // This page never renders because of the server redirect.
  return null;
}
