type SupabaseAuthVerifier = {
  auth: {
    getUser(jwt: string): Promise<{
      data: {
        user: {
          id: string;
          email?: string | null;
          email_confirmed_at?: string | null;
        } | null;
      };
      error: Error | null;
    }>;
  };
};

function isAllowedAdminEmail(email: unknown) {
  const allowedEmail = process.env["SKULL_ADMIN_EMAIL"]?.trim().toLowerCase();
  return Boolean(
    allowedEmail && typeof email === "string" && email.trim().toLowerCase() === allowedEmail,
  );
}

export async function isAdmin(
  userId: string,
  email: unknown,
  accessToken: string,
  supabase: SupabaseAuthVerifier,
) {
  if (!isAllowedAdminEmail(email)) return false;
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error) throw new Error("Não foi possível verificar a conta autorizada.", { cause: error });
  const user = data.user;
  const allowedEmail = process.env["SKULL_ADMIN_EMAIL"]?.trim().toLowerCase();
  return Boolean(
    user?.id === userId &&
    user.email_confirmed_at &&
    user.email?.trim().toLowerCase() === allowedEmail,
  );
}

export async function assertAdmin(
  userId: string,
  email: unknown,
  accessToken: string,
  supabase: SupabaseAuthVerifier,
) {
  if (!(await isAdmin(userId, email, accessToken, supabase))) throw new Error("Acesso negado");
}
